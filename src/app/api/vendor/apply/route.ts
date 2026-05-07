import { type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb/client";
import { VendorRequest } from "@/lib/mongodb/models/VendorRequest";
import { requireAuth } from "@/lib/auth/verify-token";
import { checkApiRateLimit } from "@/lib/auth/rate-limit";
import { ok, err, handleApiError } from "@/lib/utils";
import { createAuditLog } from "@/lib/security/audit";
import { z } from "zod";

const ApplySchema = z.object({
  businessName: z.string().min(2).max(200),
  businessType: z.enum(["hotel", "restaurant", "tour_operator", "other"]),
  description: z.string().min(20).max(2000),
  address: z.string().min(10).max(500),
  district: z.string().min(2).max(100),
  state: z.string().min(2).max(100),
  contactPhone: z.string().min(10).max(20),
  contactEmail: z.string().email().max(200),
  website: z.string().url().max(500).optional().or(z.literal("")),
});

export async function POST(req: NextRequest) {
  try {
    await checkApiRateLimit(req);
    const { mongoUser } = await requireAuth(req);
    await connectDB();

    // Block if already has a pending/approved request
    const existing = await VendorRequest.findOne({
      userId: mongoUser.firebaseUID,
      status: { $in: ["pending", "under_review", "approved"] },
    }).lean();

    if (existing) {
      return err("You already have an active vendor application.", 409);
    }

    const body = await req.json();
    const data = ApplySchema.parse(body);

    const request = await VendorRequest.create({
      ...data,
      userId: mongoUser.firebaseUID,
      documents: [],
      status: "pending",
    });

    await createAuditLog({
      action: "vendor.apply",
      userId: mongoUser.firebaseUID,
      targetId: String(request._id),
      targetModel: "VendorRequest",
      ip: req.headers.get("x-forwarded-for") ?? undefined,
    });

    return ok({ id: request._id, status: "pending" }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function GET(req: NextRequest) {
  try {
    const { mongoUser } = await requireAuth(req);
    await connectDB();

    const request = await VendorRequest.findOne({
      userId: mongoUser.firebaseUID,
    })
      .sort({ createdAt: -1 })
      .lean();

    return ok(request ?? null);
  } catch (error) {
    return handleApiError(error);
  }
}
