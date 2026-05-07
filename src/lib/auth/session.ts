import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import type { SessionData } from "@/types";

const SESSION_OPTIONS = {
  password: process.env.SESSION_SECRET!,
  cookieName: "destina_session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "strict" as const,
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: "/",
  },
};

export async function getSession() {
  const cookieStore = await cookies();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return getIronSession<SessionData>(cookieStore as any, SESSION_OPTIONS);
}

export async function createSession(data: SessionData) {
  const session = await getSession();
  session.uid = data.uid;
  session.email = data.email;
  session.role = data.role;
  session.name = data.name;
  session.mongoId = data.mongoId;
  await session.save();
  return session;
}

export async function destroySession() {
  const session = await getSession();
  session.destroy();
}

export async function getSessionUser(): Promise<SessionData | null> {
  const session = await getSession();
  if (!session.uid) return null;
  return {
    uid: session.uid,
    email: session.email,
    role: session.role,
    name: session.name,
    mongoId: session.mongoId,
  };
}
