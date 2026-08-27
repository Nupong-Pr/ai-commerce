import "server-only";
import { randomUUID } from "node:crypto";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

/**
 * The ONLY module that knows about S3. Locally this points at MinIO
 * (docker-compose); in production set S3_* to the org's Garage instance —
 * no code change required.
 */

export const IMAGE_CONTENT_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

export type ImageContentType = (typeof IMAGE_CONTENT_TYPES)[number];

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

const EXT_BY_TYPE: Record<ImageContentType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

const endpoint = process.env.S3_ENDPOINT;
const bucket = process.env.S3_BUCKET ?? "ai-commerce";
const publicBase = (process.env.S3_PUBLIC_URL ?? "").replace(/\/+$/, "");

const s3 = new S3Client({
  region: process.env.S3_REGION ?? "us-east-1",
  endpoint,
  forcePathStyle: (process.env.S3_FORCE_PATH_STYLE ?? "true") === "true",
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID ?? "",
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? "",
  },
});

export function isImageContentType(v: string): v is ImageContentType {
  return (IMAGE_CONTENT_TYPES as readonly string[]).includes(v);
}

/** Opaque, collision-free object key under products/. */
export function buildImageKey(contentType: ImageContentType): string {
  return `products/${randomUUID()}.${EXT_BY_TYPE[contentType]}`;
}

/** Browser-loadable URL for a stored object. */
export function publicUrl(key: string): string {
  return `${publicBase}/${key.replace(/^\/+/, "")}`;
}

/** Short-lived PUT URL the browser uploads the file to directly. */
export async function createUploadUrl(params: {
  key: string;
  contentType: ImageContentType;
}): Promise<string> {
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: params.key,
    ContentType: params.contentType,
  });
  return getSignedUrl(s3, command, { expiresIn: 300 });
}
