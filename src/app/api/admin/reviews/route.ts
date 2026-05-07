import { type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb/client";
import { Review } from "@/lib/mongodb/models/Review";
import { requireRole } from "@/lib/auth/verify-token";
import { ok, err, handleApiError, sanitiseMongoId } from "@/lib/utils";
import { z } from "zod";

const ListSchema = z.object({
  status: z.enum(["pending", "approved", "rejected", "all"]).default("all"),
  flagged: z.coerce.boolean().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

const ModerateSchema = z.object({
  reviewId: z.string().length(24),
  action: z.enum(["approve", "reject"]),
  note: z.string().max(500).optional(),
});

export async function GET(req: NextRequest) {
  try {
    await requireRole(req, "admin");
    await connectDB();

    const sp = Object.fromEntries(req.nextUrl.searchParams.entries());
    const params = ListSchema.parse(sp);

    const filter: Record<string, unknown> = {};
    if (params.status !== "all") filter.moderationStatus = params.status;
    if (params.flagged) filter.isFlagged = true;

    const skip = (params.page - 1) * params.limit;

    const [items, total] = await Promise.all([
      Review.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(params.limit)
        .lean(),
      Review.countDocuments(filter),
    ]);

    return ok({ items, total, page: params.page, limit: params.limit, totalPages: Math.ceil(total / params.limit) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireRole(req, "admin");
    await connectDB();

    const body = await req.json();
    const { reviewId, action, note } = ModerateSchema.parse(body);

    const cleanId = sanitiseMongoId(reviewId);
    const update: Record<string, unknown> = {
      moderationStatus: action === "approve" ? "approved" : "rejected",
      isModerated: true,
    };
    if (note) update.moderationNote = note;

    const review = await Review.findByIdAndUpdate(cleanId, { $set: update }, { new: true }).lean();
    if (!review) return err("Review not found", 404);

    return ok({ reviewId, action });
  } catch (error) {
    return handleApiError(error);
  }
}
