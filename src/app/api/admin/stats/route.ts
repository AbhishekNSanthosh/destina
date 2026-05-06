import { type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb/client";
import { User } from "@/lib/mongodb/models/User";
import { Place } from "@/lib/mongodb/models/Place";
import { Booking } from "@/lib/mongodb/models/Booking";
import { requireRole } from "@/lib/auth/verify-token";
import { ok, handleApiError } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    await requireRole(req, "admin");
    await connectDB();

    const [totalUsers, totalPlaces, totalBookings, pendingBookings] =
      await Promise.all([
        User.countDocuments({ isAnonymous: false }),
        Place.countDocuments({ isActive: true }),
        Booking.countDocuments(),
        Booking.countDocuments({ status: "pending" }),
      ]);

    return ok({ totalUsers, totalPlaces, totalBookings, pendingBookings });
  } catch (error) {
    return handleApiError(error);
  }
}
