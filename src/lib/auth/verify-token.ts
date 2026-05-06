import { type NextRequest } from "next/server";
import { verifyIdToken } from "@/lib/firebase/admin";
import { connectDB } from "@/lib/mongodb/client";
import { User } from "@/lib/mongodb/models/User";
import type { IUserDoc } from "@/lib/mongodb/models/User";
import type { UserRole } from "@/types";

export class AuthError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number = 401
  ) {
    super(message);
    this.name = "AuthError";
  }
}

function extractBearerToken(req: NextRequest): string | null {
  const authHeader = req.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.slice(7);
  }
  return null;
}

function extractCookieToken(req: NextRequest): string | null {
  return req.cookies.get("fb_token")?.value ?? null;
}

export async function verifyFirebaseToken(req: NextRequest): Promise<{
  uid: string;
  email: string | null;
  mongoUser: IUserDoc;
}> {
  const token = extractBearerToken(req) ?? extractCookieToken(req);

  if (!token) {
    throw new AuthError("No authentication token provided.");
  }

  let decoded;
  try {
    decoded = await verifyIdToken(token);
  } catch {
    throw new AuthError("Invalid or expired authentication token.");
  }

  if (decoded.firebase?.sign_in_provider === "anonymous") {
    // Anonymous users are allowed to browse — but block sensitive routes upstream.
    return {
      uid: decoded.uid,
      email: null,
      mongoUser: await upsertAnonymousUser(decoded.uid),
    };
  }

  await connectDB();
  const mongoUser = await User.findOne({ firebaseUID: decoded.uid });

  if (!mongoUser) {
    throw new AuthError("User record not found. Please register first.", 403);
  }
  if (mongoUser.isDisabled) {
    throw new AuthError("Account suspended. Contact support.", 403);
  }

  return { uid: decoded.uid, email: decoded.email ?? null, mongoUser };
}

async function upsertAnonymousUser(uid: string): Promise<IUserDoc> {
  await connectDB();
  const existing = await User.findOne({ firebaseUID: uid });
  if (existing) return existing;

  return User.create({
    firebaseUID: uid,
    name: "Guest",
    email: null,
    phoneNumber: null,
    photoURL: null,
    role: "user",
    provider: "anonymous",
    emailVerified: false,
    isAnonymous: true,
  });
}

export async function requireAuth(req: NextRequest) {
  const result = await verifyFirebaseToken(req);
  if (result.mongoUser.isAnonymous) {
    throw new AuthError("This action requires a registered account.", 403);
  }
  return result;
}

export async function requireRole(req: NextRequest, ...roles: UserRole[]) {
  const result = await requireAuth(req);
  if (!roles.includes(result.mongoUser.role)) {
    throw new AuthError("Insufficient permissions.", 403);
  }
  return result;
}
