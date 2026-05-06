import { type NextRequest } from "next/server";
import { verifyFirebaseToken } from "@/lib/auth/verify-token";
import { ok, handleApiError } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    const { mongoUser } = await verifyFirebaseToken(req);
    return ok({
      id: mongoUser._id.toString(),
      firebaseUID: mongoUser.firebaseUID,
      name: mongoUser.name,
      email: mongoUser.email,
      photoURL: mongoUser.photoURL,
      role: mongoUser.role,
      provider: mongoUser.provider,
      emailVerified: mongoUser.emailVerified,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
