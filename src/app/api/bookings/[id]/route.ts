import { type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb/client";
import { Booking } from "@/lib/mongodb/models/Booking";
import { requireAuth, requireRole } from "@/lib/auth/verify-token";
import { ok, err, handleApiError, sanitiseMongoId } from "@/lib/utils";

interface Context {
  params: Promise<{ id: string }>;
}

export async function GET(req: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const cleanId = sanitiseMongoId(id);
    const { mongoUser } = await requireAuth(req);

    await connectDB();
    const booking = await Booking.findById(cleanId).lean();
    if (!booking) return err("Booking not found", 404);

    // Users can only view their own bookings; admins can view all
    if (mongoUser.role !== "admin" && booking.userId !== mongoUser.firebaseUID) {
      return err("Not authorized to view this booking", 403);
    }

    return ok(booking);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const cleanId = sanitiseMongoId(id);
    const { mongoUser } = await requireAuth(req);

    await connectDB();
    const booking = await Booking.findById(cleanId);
    if (!booking) return err("Booking not found", 404);

    const body = await req.json();

    // Users can only cancel their own pending bookings
    if (mongoUser.role !== "admin") {
      if (booking.userId !== mongoUser.firebaseUID) {
        return err("Not authorized", 403);
      }
      if (body.status && body.status !== "cancelled") {
        return err("Users can only cancel bookings", 403);
      }
      if (booking.status !== "pending") {
        return err("Only pending bookings can be cancelled", 400);
      }
    }

    const allowedFields = mongoUser.role === "admin"
      ? ["status", "paymentStatus", "paymentId"]
      : ["status"];

    const update: Record<string, unknown> = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) update[field] = body[field];
    }

    const updated = await Booking.findByIdAndUpdate(
      cleanId,
      { $set: update },
      { new: true }
    ).lean();

    return ok(updated);
  } catch (error) {
    return handleApiError(error);
  }
}
