import { RateLimiterMemory } from "rate-limiter-flexible";
import { type NextRequest } from "next/server";

const loginLimiter = new RateLimiterMemory({
  points: 5,       // 5 attempts
  duration: 60,    // per 60 seconds
  blockDuration: 300, // block 5 minutes after breach
});

const apiLimiter = new RateLimiterMemory({
  points: 100,
  duration: 60,
});

const strictLimiter = new RateLimiterMemory({
  points: 10,
  duration: 60,
});

function getClientIP(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "unknown"
  );
}

export async function checkLoginRateLimit(req: NextRequest) {
  const ip = getClientIP(req);
  try {
    await loginLimiter.consume(ip);
  } catch {
    throw new Error("Too many login attempts. Please try again later.");
  }
}

export async function checkApiRateLimit(req: NextRequest) {
  const ip = getClientIP(req);
  try {
    await apiLimiter.consume(ip);
  } catch {
    throw new Error("Rate limit exceeded. Please slow down.");
  }
}

export async function checkStrictRateLimit(req: NextRequest) {
  const ip = getClientIP(req);
  try {
    await strictLimiter.consume(ip);
  } catch {
    throw new Error("Too many requests. Please try again in a minute.");
  }
}
