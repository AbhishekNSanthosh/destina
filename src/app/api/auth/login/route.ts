import { type NextRequest } from "next/server";
import { verifyIdToken } from "@/lib/firebase/admin";
import { connectDB } from "@/lib/mongodb/client";
import { User } from "@/lib/mongodb/models/User";
import { createSession } from "@/lib/auth/session";
import { checkLoginRateLimit } from "@/lib/auth/rate-limit";
import { LoginSchema } from "@/lib/validations/schemas";
import { ok, err, handleApiError } from "@/lib/utils";
import type { AuthProvider } from "@/types";

function getClientIP(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown"
  );
}

function mapProviderToAuthProvider(providerId: string): AuthProvider {
  const map: Record<string, AuthProvider> = {
    "google.com": "google",
    "github.com": "github",
    "facebook.com": "facebook",
    "phone": "phone",
    "password": "email",
    "anonymous": "anonymous",
  };
  return map[providerId] ?? "email";
}

export async function POST(req: NextRequest) {
  try {
    await checkLoginRateLimit(req);

    const body = await req.json();
    const { idToken } = LoginSchema.parse(body);

    const decoded = await verifyIdToken(idToken);

    await connectDB();

    const providerId =
      decoded.firebase?.sign_in_provider ?? "password";
    const provider = mapProviderToAuthProvider(providerId);

    const ip = getClientIP(req);
    const ua = req.headers.get("user-agent") ?? "";

    let user = await User.findOne({ firebaseUID: decoded.uid });

    if (!user) {
      user = await User.create({
        firebaseUID: decoded.uid,
        name: body.name ?? decoded.name ?? "User",
        email: decoded.email ?? null,
        phoneNumber: decoded.phone_number ?? null,
        photoURL: decoded.picture ?? null,
        role: "user",
        provider,
        emailVerified: decoded.email_verified ?? false,
        isAnonymous: provider === "anonymous",
        loginHistory: [{ ip, ua, at: new Date() }],
        lastLoginAt: new Date(),
      });
    } else {
      if (user.isDisabled) {
        return err("Account suspended. Contact support.", 403);
      }
      await User.updateOne(
        { firebaseUID: decoded.uid },
        {
          $set: {
            lastLoginAt: new Date(),
            emailVerified: decoded.email_verified ?? user.emailVerified,
            photoURL: decoded.picture ?? user.photoURL,
          },
          $push: {
            loginHistory: {
              $each: [{ ip, ua, at: new Date() }],
              $slice: -20,
            },
          },
        }
      );
    }

    await createSession({
      uid: decoded.uid,
      email: decoded.email ?? null,
      role: user.role,
      name: user.name,
      mongoId: user._id.toString(),
    });

    return ok({ role: user.role, mongoId: user._id.toString() });
  } catch (error) {
    return handleApiError(error);
  }
}
