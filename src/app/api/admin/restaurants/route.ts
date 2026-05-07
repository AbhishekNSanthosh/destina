import { type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb/client";
import { Restaurant } from "@/lib/mongodb/models/Restaurant";
import { CreateRestaurantSchema } from "@/lib/validations/schemas";
import { requireRole } from "@/lib/auth/verify-token";
import { ok, err, handleApiError, sanitiseMongoId } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    await requireRole(req, "admin");
    await connectDB();

    const page = Number(req.nextUrl.searchParams.get("page") ?? 1);
    const limit = Math.min(Number(req.nextUrl.searchParams.get("limit") ?? 20), 100);
    const skip = (page - 1) * limit;
    const placeId = req.nextUrl.searchParams.get("placeId");
    const includeInactive = req.nextUrl.searchParams.get("includeInactive") === "true";

    const filter: Record<string, unknown> = {};
    if (!includeInactive) filter.isActive = true;
    if (placeId) filter.placeId = placeId;

    const [items, total] = await Promise.all([
      Restaurant.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Restaurant.countDocuments(filter),
    ]);

    return ok({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const { mongoUser } = await requireRole(req, "admin", "vendor");
    await connectDB();

    const body = await req.json();
    const data = CreateRestaurantSchema.parse(body);

    const restaurant = await Restaurant.create({ ...data, createdBy: mongoUser.firebaseUID });
    return ok(restaurant, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireRole(req, "admin");
    await connectDB();

    const id = req.nextUrl.searchParams.get("id");
    if (!id) return err("id query parameter is required", 400);

    const cleanId = sanitiseMongoId(id);
    const restaurant = await Restaurant.findByIdAndUpdate(
      cleanId,
      { $set: { isActive: false } },
      { new: true }
    ).lean();

    if (!restaurant) return err("Restaurant not found", 404);
    return ok({ message: "Restaurant deactivated" });
  } catch (error) {
    return handleApiError(error);
  }
}
