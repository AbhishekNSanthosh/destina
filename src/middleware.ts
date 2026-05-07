import { NextResponse, type NextRequest } from "next/server";
import { verifyIdTokenEdge } from "@/lib/auth/edge-verify";

// Routes that require a valid Firebase session
const PROTECTED_ROUTES = ["/dashboard", "/dashboard/:path*"];
const ADMIN_ROUTES = ["/admin", "/admin/:path*"];
const VENDOR_ROUTES = ["/vendor", "/vendor/:path*"];

function matchesPattern(pathname: string, patterns: string[]): boolean {
  return patterns.some((pattern) => {
    const base = pattern.replace(/\/:\w+\*/g, "");
    return pathname === base || pathname.startsWith(base + "/");
  });
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // ── CSRF: reject non-safe mutations without Origin/Referer from same host
  if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
    const origin = req.headers.get("origin");
    const host = req.headers.get("host");
    if (origin && host && !origin.includes(host)) {
      return NextResponse.json({ error: "CSRF check failed" }, { status: 403 });
    }
  }

  // ── Security headers are set in next.config.ts ──────────────────────────

  // ── Admin route guard ─────────────────────────────────────────────────────
  if (matchesPattern(pathname, ADMIN_ROUTES)) {
    const token =
      req.cookies.get("fb_token")?.value ??
      req.headers.get("authorization")?.replace("Bearer ", "");

    if (!token) {
      return NextResponse.redirect(new URL("/login?reason=auth", req.url));
    }

    try {
      const decoded = await verifyIdTokenEdge(token);
      const role = decoded["role"] as string | undefined;
      if (role !== "admin") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    } catch {
      return NextResponse.redirect(new URL("/login?reason=expired", req.url));
    }
  }

  // ── Vendor route guard ────────────────────────────────────────────────────
  if (matchesPattern(pathname, VENDOR_ROUTES)) {
    const token =
      req.cookies.get("fb_token")?.value ??
      req.headers.get("authorization")?.replace("Bearer ", "");

    if (!token) {
      return NextResponse.redirect(new URL("/login?reason=auth", req.url));
    }

    try {
      const decoded = await verifyIdTokenEdge(token);
      const role = decoded["role"] as string | undefined;
      if (!["vendor", "admin"].includes(role ?? "")) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    } catch {
      return NextResponse.redirect(new URL("/login?reason=expired", req.url));
    }
  }

  // ── Dashboard route guard (any authenticated user) ────────────────────────
  if (matchesPattern(pathname, PROTECTED_ROUTES)) {
    const token =
      req.cookies.get("fb_token")?.value ??
      req.headers.get("authorization")?.replace("Bearer ", "");

    if (!token) {
      return NextResponse.redirect(new URL("/login?reason=auth", req.url));
    }

    try {
      await verifyIdTokenEdge(token);
    } catch {
      return NextResponse.redirect(new URL("/login?reason=expired", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|public/).*)",
  ],
};
