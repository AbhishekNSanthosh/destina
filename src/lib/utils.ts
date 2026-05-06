import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ApiResponse } from "@/types";
import { NextResponse } from "next/server";
import { AuthError } from "@/lib/auth/verify-token";
import { ZodError } from "zod";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

export function ok<T>(data: T, status = 200): NextResponse<ApiResponse<T>> {
  return NextResponse.json({ success: true, data }, { status });
}

export function err(
  message: string,
  status = 400
): NextResponse<ApiResponse<never>> {
  return NextResponse.json({ success: false, error: message }, { status });
}

export function handleApiError(error: unknown): NextResponse<ApiResponse<never>> {
  if (error instanceof AuthError) {
    return err(error.message, error.statusCode);
  }
  if (error instanceof ZodError) {
    const msg = error.errors.map((e) => `${e.path.join(".")}: ${e.message}`).join("; ");
    return err(`Validation failed: ${msg}`, 422);
  }
  if (error instanceof Error) {
    // Don't leak internal error details in production
    if (process.env.NODE_ENV !== "production") {
      console.error("[API Error]", error);
    }
    return err("Internal server error", 500);
  }
  return err("Unknown error", 500);
}

export function sanitiseMongoId(id: string): string {
  if (!/^[a-f0-9]{24}$/i.test(id)) {
    throw new Error("Invalid ID format");
  }
  return id;
}

export function formatCurrency(amount: number, currency = "INR"): string {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency }).format(
    amount
  );
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
