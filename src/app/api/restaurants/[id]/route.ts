import { type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb/client";
import { Restaurant } from "@/lib/mongodb/models/Restaurant";
import { ok, err, handleApiError, sanitiseMongoId } from "@/lib/utils";

interface Context {
  params: Promise<{ id: string }>;
}

export async function GET(_req: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const cleanId = sanitiseMongoId(id);

    await connectDB();
    const restaurant = await Restaurant.findOne({ _id: cleanId, isActive: true }).lean();

    if (!restaurant) return err("Restaurant not found", 404);
    return ok(restaurant);
  } catch (error) {
    return handleApiError(error);
  }
}
