import type { CloudinaryUploadResult } from "@/types";

interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

function getConfig(): CloudinaryConfig {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary environment variables not configured.");
  }
  return { cloudName, apiKey, apiSecret };
}

/** Upload a File/Blob to Cloudinary using the REST upload API (no SDK needed) */
export async function uploadToCloudinary(
  file: File | Buffer,
  options: {
    folder?: string;
    publicId?: string;
    transformation?: string;
    maxSizeMb?: number;
  } = {}
): Promise<CloudinaryUploadResult> {
  const { cloudName, apiKey, apiSecret } = getConfig();
  const { folder = "destina", maxSizeMb = 10 } = options;

  const bytes = file instanceof File ? file.size : (file as Buffer).length;
  if (bytes > maxSizeMb * 1024 * 1024) {
    throw new Error(`File size exceeds ${maxSizeMb} MB limit.`);
  }

  const timestamp = Math.floor(Date.now() / 1000).toString();

  const paramsToSign: Record<string, string> = {
    folder,
    timestamp,
    ...(options.publicId ? { public_id: options.publicId } : {}),
    ...(options.transformation ? { transformation: options.transformation } : {}),
  };

  const signature = await generateSignature(paramsToSign, apiSecret);

  const formData = new FormData();
  if (file instanceof File) {
    formData.append("file", file);
  } else {
    const blob = new Blob([new Uint8Array(file)]);
    formData.append("file", blob);
  }
  formData.append("api_key", apiKey);
  formData.append("timestamp", timestamp);
  formData.append("folder", folder);
  formData.append("signature", signature);
  if (options.publicId) formData.append("public_id", options.publicId);
  if (options.transformation) formData.append("transformation", options.transformation);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    { method: "POST", body: formData }
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Cloudinary upload failed: ${text}`);
  }

  const data = await res.json();

  return {
    public_id: data.public_id,
    secure_url: data.secure_url,
    width: data.width,
    height: data.height,
    format: data.format,
    bytes: data.bytes,
  };
}

/** Delete an image from Cloudinary by public_id */
export async function deleteFromCloudinary(publicId: string): Promise<void> {
  const { cloudName, apiKey, apiSecret } = getConfig();
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const signature = await generateSignature({ public_id: publicId, timestamp }, apiSecret);

  const formData = new FormData();
  formData.append("public_id", publicId);
  formData.append("api_key", apiKey);
  formData.append("timestamp", timestamp);
  formData.append("signature", signature);

  await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, {
    method: "POST",
    body: formData,
  });
}

/** Generate SHA-1 HMAC signature for Cloudinary requests */
async function generateSignature(
  params: Record<string, string>,
  secret: string
): Promise<string> {
  const sortedStr =
    Object.keys(params)
      .sort()
      .map((k) => `${k}=${params[k]}`)
      .join("&") + secret;

  const encoder = new TextEncoder();
  const data = encoder.encode(sortedStr);
  const hashBuffer = await crypto.subtle.digest("SHA-1", data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Cloudinary transformation URL helpers */
export function cloudinaryUrl(
  publicId: string,
  transforms: { width?: number; height?: number; quality?: number; format?: string } = {}
): string {
  const { cloudName } = getConfig();
  const { width, height, quality = 80, format = "auto" } = transforms;
  const t = [
    width ? `w_${width}` : "",
    height ? `h_${height}` : "",
    `q_${quality}`,
    `f_${format}`,
    "c_fill",
  ]
    .filter(Boolean)
    .join(",");

  return `https://res.cloudinary.com/${cloudName}/image/upload/${t}/${publicId}`;
}
