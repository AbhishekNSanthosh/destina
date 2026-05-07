import { type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb/client";
import { Booking } from "@/lib/mongodb/models/Booking";
import { requireAuth } from "@/lib/auth/verify-token";
import { ok, err, handleApiError, sanitiseMongoId } from "@/lib/utils";
import { createAuditLog } from "@/lib/security/audit";
import { z } from "zod";

const CancelSchema = z.object({
  reason: z.string().min(5).max(500),
});

// Refund percentage based on days before check-in
function getRefundPercent(checkIn: Date): number {
  const daysUntil = Math.ceil((checkIn.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (daysUntil >= 7) return 100;
  if (daysUntil >= 3) return 75;
  if (daysUntil >= 1) return 50;
  return 0;
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { mongoUser } = await requireAuth(req);
    await connectDB();

    const { id } = await params;
    const safeId = sanitiseMongoId(id);
    const userId = mongoUser.firebaseUID;

    const body = await req.json();
    const { reason } = CancelSchema.parse(body);

    const booking = await Booking.findById(safeId);
    if (!booking) return err("Booking not found", 404);

    // Ownership check
    if (booking.userId !== userId && mongoUser.role !== "admin") {
      return err("Not authorised to cancel this booking", 403);
    }

    if (["cancelled", "completed"].includes(booking.status)) {
      return err(`Booking is already ${booking.status}`, 400);
    }

    const refundPercent = getRefundPercent(booking.checkIn);
    const refundAmount = Math.round((booking.totalAmount * refundPercent) / 100);

    booking.status = "cancelled";
    booking.cancellationReason = reason;
    booking.cancelledAt = new Date();
    booking.refundAmount = refundAmount;

    if (refundAmount > 0 && booking.paymentStatus === "paid") {
      booking.paymentStatus = "refunded";
    }

    await booking.save();

    await createAuditLog({
      action: "booking.cancel",
      userId,
      targetId: safeId,
      targetModel: "Booking",
      metadata: { reason, refundAmount, refundPercent },
      ip: req.headers.get("x-forwarded-for") ?? undefined,
    });

    return ok({
      id: safeId,
      status: "cancelled",
      refundAmount,
      refundPercent,
      message: refundAmount > 0
        ? `Refund of ₹${refundAmount} will be processed within 5-7 business days.`
        : "No refund applicable as per cancellation policy.",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
