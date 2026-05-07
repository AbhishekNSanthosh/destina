import { type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb/client";
import { TripPlan } from "@/lib/mongodb/models/TripPlan";
import { requireAuth } from "@/lib/auth/verify-token";
import { checkApiRateLimit } from "@/lib/auth/rate-limit";
import { ok, handleApiError } from "@/lib/utils";
import { z } from "zod";
import { randomUUID } from "crypto";

const TripDayPlaceSchema = z.object({
  placeId: z.string().length(24),
  placeName: z.string().max(200),
  placeImage: z.string().url().optional(),
  order: z.number().int().min(0),
  duration: z.string().max(50).optional(),
  activities: z.array(z.string().max(200)).max(20).default([]),
  notes: z.string().max(500).optional(),
  hotelId: z.string().length(24).optional(),
});

const TripDaySchema = z.object({
  day: z.number().int().min(1),
  date: z.string().datetime(),
  title: z.string().max(200).default("Day"),
  places: z.array(TripDayPlaceSchema).max(20).default([]),
  notes: z.string().max(1000).optional(),
});

const CreateTripSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().max(1000).optional(),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  days: z.array(TripDaySchema).max(30).default([]),
  totalBudget: z.number().min(0).default(0),
  isPublic: z.boolean().default(false),
  coverImage: z.string().url().optional(),
});

export async function GET(req: NextRequest) {
  try {
    await checkApiRateLimit(req);
    const { mongoUser } = await requireAuth(req);
    await connectDB();

    const page = Number(req.nextUrl.searchParams.get("page") ?? 1);
    const limit = Math.min(Number(req.nextUrl.searchParams.get("limit") ?? 10), 50);
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      TripPlan.find({ userId: mongoUser.firebaseUID })
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      TripPlan.countDocuments({ userId: mongoUser.firebaseUID }),
    ]);

    return ok({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    await checkApiRateLimit(req);
    const { mongoUser } = await requireAuth(req);
    await connectDB();

    const body = await req.json();
    const data = CreateTripSchema.parse(body);

    if (new Date(data.endDate) <= new Date(data.startDate)) {
      return ok({ error: "End date must be after start date" }, 400);
    }

    const shareToken = data.isPublic ? randomUUID() : undefined;

    const plan = await TripPlan.create({
      ...data,
      userId: mongoUser.firebaseUID,
      shareToken,
      collaborators: [],
      estimatedCost: 0,
      status: "draft",
    });

    return ok(plan, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
