import { type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb/client";
import { User } from "@/lib/mongodb/models/User";
import { requireRole } from "@/lib/auth/verify-token";
import { UpdateUserRoleSchema } from "@/lib/validations/schemas";
import { ok, err, handleApiError } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    await requireRole(req, "admin");
    await connectDB();

    const page = Number(req.nextUrl.searchParams.get("page") ?? 1);
    const limit = Math.min(Number(req.nextUrl.searchParams.get("limit") ?? 20), 100);
    const skip = (page - 1) * limit;
    const search = req.nextUrl.searchParams.get("search");

    const filter: Record<string, unknown> = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const [items, total] = await Promise.all([
      User.find(filter)
        .select("-loginHistory")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    return ok({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { mongoUser: admin } = await requireRole(req, "admin");
    await connectDB();

    const body = await req.json();
    const { userId, role } = UpdateUserRoleSchema.parse(body);

    // Prevent self-demotion
    if (admin.firebaseUID === userId && role !== "admin") {
      return err("You cannot change your own admin role", 400);
    }

    const user = await User.findOneAndUpdate(
      { firebaseUID: userId },
      { $set: { role } },
      { new: true }
    ).lean();

    if (!user) return err("User not found", 404);
    return ok({ userId, role });
  } catch (error) {
    return handleApiError(error);
  }
}
