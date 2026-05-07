import { type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb/client";
import { Booking } from "@/lib/mongodb/models/Booking";
import { requireRole } from "@/lib/auth/verify-token";
import { ok, handleApiError } from "@/lib/utils";
import { z } from "zod";

const ListSchema = z.object({
  status: z.enum(["pending", "confirmed", "cancelled", "completed", "expired", "all"]).default("all"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export async function GET(req: NextRequest) {
  try {
    await requireRole(req, "admin");
    await connectDB();

    const sp = Object.fromEntries(req.nextUrl.searchParams.entries());
    const params = ListSchema.parse(sp);

    const filter: Record<string, unknown> = {};
    if (params.status !== "all") filter.status = params.status;

    const skip = (params.page - 1) * params.limit;

    const [items, total] = await Promise.all([
      Booking.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(params.limit)
        .populate("placeId", "name slug")
        .lean(),
      Booking.countDocuments(filter),
    ]);

    return ok({ items, total, page: params.page, limit: params.limit, totalPages: Math.ceil(total / params.limit) });
  } catch (error) {
    return handleApiError(error);
  }
}
