import { type NextRequest } from "next/server";
import { destroySession } from "@/lib/auth/session";
import { ok, handleApiError } from "@/lib/utils";

export async function POST(_req: NextRequest) {
  try {
    await destroySession();
    return ok({ message: "Logged out" });
  } catch (error) {
    return handleApiError(error);
  }
}
