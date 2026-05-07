import { type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb/client";
import { User } from "@/lib/mongodb/models/User";
import { Place } from "@/lib/mongodb/models/Place";
import type { IPlaceDoc } from "@/lib/mongodb/models/Place";
import { Hotel } from "@/lib/mongodb/models/Hotel";
import { Booking } from "@/lib/mongodb/models/Booking";
import { Review } from "@/lib/mongodb/models/Review";
import { VendorRequest } from "@/lib/mongodb/models/VendorRequest";
import { requireRole } from "@/lib/auth/verify-token";
import { ok, handleApiError } from "@/lib/utils";

export const revalidate = 60;

export async function GET(req: NextRequest) {
  try {
    await requireRole(req, "admin");
    await connectDB();

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    const [
      totalUsers,
      newUsersThisMonth,
      usersByRole,
      totalPlaces,
      placesByCategory,
      placesByState,
      topRatedPlaces,
      totalBookings,
      bookingsByStatus,
      bookingsThisMonth,
      revenueAgg,
      revenueThisMonth,
      revenuePrevMonth,
      totalReviews,
      pendingReviews,
      flaggedReviews,
      avgRatingAgg,
      vendorStats,
      totalHotels,
      bookingsTrend,
    ] = await Promise.all([
      User.countDocuments({ isAnonymous: false }),
      User.countDocuments({ isAnonymous: false, createdAt: { $gte: monthStart } }),

      User.aggregate([
        { $match: { isAnonymous: false } },
        { $group: { _id: "$role", count: { $sum: 1 } } },
      ]),

      Place.countDocuments({ isActive: true }),
      Place.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: "$category", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Place.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: "$state", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (Place as any).find({ isActive: true }, "name slug rating reviewCount category state district")
        .sort({ rating: -1 })
        .limit(5)
        .lean() as Promise<IPlaceDoc[]>,

      Booking.countDocuments(),
      Booking.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Booking.countDocuments({ createdAt: { $gte: monthStart } }),
      Booking.aggregate([
        { $match: { paymentStatus: "paid" } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),
      Booking.aggregate([
        { $match: { paymentStatus: "paid", createdAt: { $gte: monthStart } } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),
      Booking.aggregate([
        { $match: { paymentStatus: "paid", createdAt: { $gte: prevMonthStart, $lt: monthStart } } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),

      Review.countDocuments(),
      Review.countDocuments({ moderationStatus: "pending" }),
      Review.countDocuments({ isFlagged: true }),
      Review.aggregate([
        { $group: { _id: null, avg: { $avg: "$rating" } } },
      ]),

      VendorRequest.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),

      Hotel.countDocuments({ isActive: true }),

      // Last 6 months booking trend
      Booking.aggregate([
        {
          $match: {
            createdAt: {
              $gte: new Date(new Date().setMonth(new Date().getMonth() - 6)),
            },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            count: { $sum: 1 },
            revenue: { $sum: "$totalAmount" },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),
    ]);

    const byRoleMap = Object.fromEntries(usersByRole.map((r: { _id: string; count: number }) => [r._id, r.count]));
    const byCategoryMap = Object.fromEntries(placesByCategory.map((r: { _id: string; count: number }) => [r._id, r.count]));
    const byStateMap = Object.fromEntries(placesByState.map((r: { _id: string; count: number }) => [r._id, r.count]));
    const byStatusMap = Object.fromEntries(bookingsByStatus.map((r: { _id: string; count: number }) => [r._id, r.count]));
    const vendorMap: Record<string, number> = {};
    for (const v of vendorStats as { _id: string; count: number }[]) vendorMap[v._id] = v.count;

    const totalRevenue = revenueAgg[0]?.total ?? 0;
    const thisMonthRevenue = revenueThisMonth[0]?.total ?? 0;
    const prevMonthRevenue = revenuePrevMonth[0]?.total ?? 0;
    const revenueGrowth = prevMonthRevenue
      ? ((thisMonthRevenue - prevMonthRevenue) / prevMonthRevenue) * 100
      : 0;

    return ok({
      users: {
        total: totalUsers,
        newThisMonth: newUsersThisMonth,
        byRole: byRoleMap,
      },
      places: {
        total: totalPlaces,
        byCategory: byCategoryMap,
        byState: byStateMap,
        topRated: topRatedPlaces,
      },
      bookings: {
        total: totalBookings,
        thisMonth: bookingsThisMonth,
        byStatus: byStatusMap,
        revenue: totalRevenue,
        revenueThisMonth: thisMonthRevenue,
        revenueGrowth: Math.round(revenueGrowth * 10) / 10,
        trend: bookingsTrend,
      },
      reviews: {
        total: totalReviews,
        pending: pendingReviews,
        flagged: flaggedReviews,
        avgRating: Math.round((avgRatingAgg[0]?.avg ?? 0) * 10) / 10,
      },
      vendors: {
        total: (vendorMap.approved ?? 0),
        pending: (vendorMap.pending ?? 0) + (vendorMap.under_review ?? 0),
        approved: vendorMap.approved ?? 0,
      },
      hotels: { total: totalHotels },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
