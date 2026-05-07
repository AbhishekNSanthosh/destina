import { type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb/client";
import { TripPlan } from "@/lib/mongodb/models/TripPlan";
import { requireAuth } from "@/lib/auth/verify-token";
import { ok, err, handleApiError, sanitiseMongoId } from "@/lib/utils";
import { z } from "zod";
import { randomUUID } from "crypto";

const UpdateTripSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  description: z.string().max(1000).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  days: z.array(z.unknown()).max(30).optional(),
  totalBudget: z.number().min(0).optional(),
  isPublic: z.boolean().optional(),
  status: z.enum(["draft", "confirmed", "completed"]).optional(),
  coverImage: z.string().url().optional(),
});

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { mongoUser } = await requireAuth(req);
    await connectDB();

    const { id } = await params;
    const safeId = sanitiseMongoId(id);
    const plan = await TripPlan.findById(safeId).lean();
    if (!plan) return err("Trip plan not found", 404);

    const isOwner = plan.userId === mongoUser.firebaseUID;
    const isCollab = plan.collaborators.includes(mongoUser.firebaseUID);
    if (!isOwner && !isCollab && !plan.isPublic) {
      return err("Access denied", 403);
    }

    return ok(plan);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { mongoUser } = await requireAuth(req);
    await connectDB();

    const { id } = await params;
    const safeId = sanitiseMongoId(id);

    const plan = await TripPlan.findById(safeId);
    if (!plan) return err("Trip plan not found", 404);

    if (plan.userId !== mongoUser.firebaseUID && mongoUser.role !== "admin") {
      return err("Not authorised to update this plan", 403);
    }

    const body = await req.json();
    const updates = UpdateTripSchema.parse(body);
    const mutable = updates as Record<string, unknown>;

    if (updates.isPublic === true && !plan.shareToken) {
      mutable.shareToken = randomUUID();
    }
    if (updates.isPublic === false) {
      mutable.shareToken = undefined;
    }

    Object.assign(plan, mutable);
    await plan.save();

    return ok(plan);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { mongoUser } = await requireAuth(req);
    await connectDB();

    const { id } = await params;
    const safeId = sanitiseMongoId(id);

    const plan = await TripPlan.findById(safeId);
    if (!plan) return err("Trip plan not found", 404);

    if (plan.userId !== mongoUser.firebaseUID && mongoUser.role !== "admin") {
      return err("Not authorised to delete this plan", 403);
    }

    await plan.deleteOne();
    return ok({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
