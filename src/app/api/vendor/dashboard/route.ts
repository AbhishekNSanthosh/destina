import { type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb/client";
import { Hotel } from "@/lib/mongodb/models/Hotel";
import { Restaurant } from "@/lib/mongodb/models/Restaurant";
import { Booking } from "@/lib/mongodb/models/Booking";
import { requireRole } from "@/lib/auth/verify-token";
import { ok, handleApiError } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    const { mongoUser } = await requireRole(req, "vendor", "admin");
    await connectDB();

    const vendorId = mongoUser.firebaseUID;
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [hotels, restaurants, totalBookings, monthBookings, pendingBookings, recentBookings] =
      await Promise.all([
        Hotel.countDocuments({ vendorId, isActive: true }),
        Restaurant.countDocuments({ vendorId, isActive: true }),
        Booking.countDocuments({ vendorId }),
        Booking.countDocuments({ vendorId, createdAt: { $gte: monthStart } }),
        Booking.countDocuments({ vendorId, status: "pending" }),
        Booking.find({ vendorId })
          .sort({ createdAt: -1 })
          .limit(5)
          .populate("placeId", "name slug")
          .lean(),
      ]);

    const revenueAgg = await Booking.aggregate([
      { $match: { vendorId, paymentStatus: "paid" } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]);

    const monthRevenueAgg = await Booking.aggregate([
      { $match: { vendorId, paymentStatus: "paid", createdAt: { $gte: monthStart } } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]);

    return ok({
      properties: { hotels, restaurants },
      bookings: {
        total: totalBookings,
        thisMonth: monthBookings,
        pending: pendingBookings,
        recent: recentBookings,
      },
      revenue: {
        total: revenueAgg[0]?.total ?? 0,
        thisMonth: monthRevenueAgg[0]?.total ?? 0,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
