import { type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb/client";
import { Booking } from "@/lib/mongodb/models/Booking";
import { Place } from "@/lib/mongodb/models/Place";
import { CreateBookingSchema } from "@/lib/validations/schemas";
import { requireAuth } from "@/lib/auth/verify-token";
import { checkStrictRateLimit } from "@/lib/auth/rate-limit";
import { ok, err, handleApiError, sanitiseMongoId } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    const { mongoUser } = await requireAuth(req);
    await connectDB();

    const page = Number(req.nextUrl.searchParams.get("page") ?? 1);
    const limit = Math.min(Number(req.nextUrl.searchParams.get("limit") ?? 20), 50);
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = { userId: mongoUser.firebaseUID };

    // Admins can see all bookings
    if (mongoUser.role === "admin") {
      const targetUserId = req.nextUrl.searchParams.get("userId");
      if (targetUserId) filter.userId = targetUserId;
      else delete filter.userId;
    }

    const [items, total] = await Promise.all([
      Booking.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Booking.countDocuments(filter),
    ]);

    return ok({
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    await checkStrictRateLimit(req);
    const { mongoUser } = await requireAuth(req);
    await connectDB();

    const body = await req.json();
    const data = CreateBookingSchema.parse(body);

    // Validate place exists
    const placeId = sanitiseMongoId(data.placeId);
    const place = await Place.findOne({ _id: placeId, isActive: true }).lean();
    if (!place) return err("Place not found or unavailable", 404);

    // Check for overlapping bookings (same user, same place, overlapping dates)
    const overlap = await Booking.findOne({
      userId: mongoUser.firebaseUID,
      placeId,
      status: { $nin: ["cancelled"] },
      $or: [
        { checkIn: { $lt: new Date(data.checkOut), $gte: new Date(data.checkIn) } },
        { checkOut: { $gt: new Date(data.checkIn), $lte: new Date(data.checkOut) } },
      ],
    }).lean();

    if (overlap) {
      return err("You already have a booking for overlapping dates", 409);
    }

    const entryFee = place.entryFee ?? 0;
    const totalAmount = entryFee * data.guests;

    const booking = await Booking.create({
      userId: mongoUser.firebaseUID,
      placeId,
      hotelId: data.hotelId ? sanitiseMongoId(data.hotelId) : undefined,
      checkIn: new Date(data.checkIn),
      checkOut: new Date(data.checkOut),
      guests: data.guests,
      totalAmount,
      specialRequests: data.specialRequests,
      status: "pending",
      paymentStatus: entryFee === 0 ? "paid" : "pending",
    });

    return ok(booking, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
