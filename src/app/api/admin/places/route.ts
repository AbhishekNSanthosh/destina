import { type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb/client";
import { Place } from "@/lib/mongodb/models/Place";
import { CreatePlaceSchema } from "@/lib/validations/schemas";
import { requireRole } from "@/lib/auth/verify-token";
import { ok, err, handleApiError, slugify, sanitiseMongoId } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    await requireRole(req, "admin");
    await connectDB();

    const page = Number(req.nextUrl.searchParams.get("page") ?? 1);
    const limit = Math.min(Number(req.nextUrl.searchParams.get("limit") ?? 20), 100);
    const skip = (page - 1) * limit;
    const search = req.nextUrl.searchParams.get("search");
    const includeInactive = req.nextUrl.searchParams.get("includeInactive") === "true";

    const filter: Record<string, unknown> = {};
    if (!includeInactive) filter.isActive = true;
    if (search) {
      filter.$text = { $search: search };
    }

    const [items, total] = await Promise.all([
      Place.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Place.countDocuments(filter),
    ]);

    return ok({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const { mongoUser } = await requireRole(req, "admin");
    await connectDB();

    const body = await req.json();
    const data = CreatePlaceSchema.parse(body);

    const slug = slugify(data.name);
    const existingSlug = await Place.findOne({ slug }).lean();
    const finalSlug = existingSlug ? `${slug}-${Date.now()}` : slug;

    const place = await Place.create({
      ...data,
      slug: finalSlug,
      createdBy: mongoUser.firebaseUID,
    });

    return ok(place, 201);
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
    const place = await Place.findByIdAndUpdate(
      cleanId,
      { $set: { isActive: false } },
      { new: true }
    ).lean();

    if (!place) return err("Place not found", 404);
    return ok({ message: "Place deactivated" });
  } catch (error) {
    return handleApiError(error);
  }
}
