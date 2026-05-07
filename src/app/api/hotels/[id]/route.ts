import { type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb/client";
import { Hotel } from "@/lib/mongodb/models/Hotel";
import { ok, err, handleApiError, sanitiseMongoId } from "@/lib/utils";

interface Context {
  params: Promise<{ id: string }>;
}

export async function GET(_req: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const cleanId = sanitiseMongoId(id);

    await connectDB();
    const hotel = await Hotel.findOne({ _id: cleanId, isActive: true }).lean();

    if (!hotel) return err("Hotel not found", 404);
    return ok(hotel);
  } catch (error) {
    return handleApiError(error);
  }
}
