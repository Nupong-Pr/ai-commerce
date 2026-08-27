"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";

const ACCEPT = "image/jpeg,image/png,image/webp,image/avif";
const MAX_BYTES = 5 * 1024 * 1024;

export function ImageUploader({
  name = "imageUrl",
  defaultValue = null,
}: {
  name?: string;
  defaultValue?: string | null;
}) {
  const [url, setUrl] = useState<string | null>(defaultValue);
  const [status, setStatus] = useState<"idle" | "uploading" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setError(null);
    if (!ACCEPT.split(",").includes(file.type)) {
      setError("รองรับเฉพาะไฟล์ jpg, png, webp, avif");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("ไฟล์ใหญ่เกิน 5MB");
      return;
    }

    setStatus("uploading");
    try {
      const res = await fetch("/api/uploads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentType: file.type, size: file.size }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "อัปโหลดไม่สำเร็จ");
      const { uploadUrl, publicUrl } = (await res.json()) as {
        uploadUrl: string;
        publicUrl: string;
      };

      const put = await fetch(uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!put.ok) throw new Error("อัปโหลดไปที่ที่เก็บไฟล์ไม่สำเร็จ");

      setUrl(publicUrl);
      setStatus("idle");
    } catch (e) {
      setStatus("error");
      setError(e instanceof Error ? e.message : "อัปโหลดไม่สำเร็จ");
    }
  }

  return (
    <div className="flex items-start gap-4">
      <input type="hidden" name={name} value={url ?? ""} readOnly />

      <div className="relative h-32 w-32 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
        {url ? (
          <Image src={url} alt="ภาพสินค้า" fill sizes="128px" className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-gray-400">
            ไม่มีรูป
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleFile(f);
            e.target.value = "";
          }}
        />
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={status === "uploading"}
            onClick={() => inputRef.current?.click()}
          >
            {status === "uploading" ? "กำลังอัปโหลด..." : url ? "เปลี่ยนรูป" : "อัปโหลดรูป"}
          </Button>
          {url ? (
            <Button type="button" variant="ghost" size="sm" onClick={() => setUrl(null)}>
              ลบรูป
            </Button>
          ) : null}
        </div>
        <p className="text-xs text-gray-400">jpg, png, webp, avif · ไม่เกิน 5MB</p>
        {error ? <p className="text-xs text-red-600">{error}</p> : null}
      </div>
    </div>
  );
}
