import { type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb/client";
import { Place } from "@/lib/mongodb/models/Place";
import { CreatePlaceSchema } from "@/lib/validations/schemas";
import { requireRole } from "@/lib/auth/verify-token";
import { ok, err, handleApiError, sanitiseMongoId } from "@/lib/utils";

interface Context {
  params: Promise<{ id: string }>;
}

export async function GET(_req: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const cleanId = sanitiseMongoId(id);

    await connectDB();
    const place = await Place.findOne({ _id: cleanId, isActive: true }).lean();

    if (!place) return err("Place not found", 404);
    return ok(place);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const cleanId = sanitiseMongoId(id);

    await requireRole(req, "admin", "vendor");
    await connectDB();

    const body = await req.json();
    const data = CreatePlaceSchema.partial().parse(body);

    const place = await Place.findByIdAndUpdate(
      cleanId,
      { $set: data },
      { new: true }
    ).lean();

    if (!place) return err("Place not found", 404);
    return ok(place);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const cleanId = sanitiseMongoId(id);

    await requireRole(req, "admin");
    await connectDB();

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
