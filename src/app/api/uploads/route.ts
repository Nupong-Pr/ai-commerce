import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/dal";
import {
  IMAGE_CONTENT_TYPES,
  MAX_IMAGE_BYTES,
  buildImageKey,
  createUploadUrl,
  publicUrl,
} from "@/lib/storage";

const bodySchema = z.object({
  contentType: z.enum(IMAGE_CONTENT_TYPES),
  size: z.number().int().positive().max(MAX_IMAGE_BYTES).optional(),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "รองรับเฉพาะไฟล์รูปภาพ (jpg, png, webp, avif) ขนาดไม่เกิน 5MB" },
      { status: 400 },
    );
  }

  const key = buildImageKey(parsed.data.contentType);
  const uploadUrl = await createUploadUrl({
    key,
    contentType: parsed.data.contentType,
  });

  return NextResponse.json({ uploadUrl, key, publicUrl: publicUrl(key) });
}
