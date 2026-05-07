// Input sanitization utilities — strip dangerous content from user input

const HTML_ESCAPE: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#x27;",
  "/": "&#x2F;",
};

export function escapeHtml(str: string): string {
  return str.replace(/[&<>"'/]/g, (ch) => HTML_ESCAPE[ch] ?? ch);
}

/** Strip all HTML tags — use for plain text fields */
export function stripHtml(str: string): string {
  return str.replace(/<[^>]*>/g, "").trim();
}

/** Sanitize a plain-text field: strip HTML and trim */
export function sanitizeText(str: unknown): string {
  if (typeof str !== "string") return "";
  return stripHtml(str).slice(0, 5000);
}

/** Prevent NoSQL injection — remove keys starting with $ or containing . */
export function sanitizeMongoQuery<T extends Record<string, unknown>>(obj: T): T {
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (k.startsWith("$") || k.includes(".")) continue;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      clean[k] = sanitizeMongoQuery(v as Record<string, unknown>);
    } else {
      clean[k] = v;
    }
  }
  return clean as T;
}

/** Validate a URL is http/https only (no file://, javascript:, etc.) */
export function isSafeUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/** Validate uploaded file MIME type against an allowlist */
export function isAllowedMimeType(
  mimeType: string,
  allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"]
): boolean {
  return allowed.includes(mimeType.toLowerCase());
}

/** Max file size in bytes (default 10 MB) */
export function isFileSizeAllowed(bytes: number, maxMb = 10): boolean {
  return bytes <= maxMb * 1024 * 1024;
}
