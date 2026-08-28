/**
 * User-facing chat strings shared by the server route and the client widget.
 * Plain constants only — safe to import from either side.
 */

/** Shown when the AI provider is unreachable or errors mid-stream. */
export const AI_UNAVAILABLE_MESSAGE =
  "ขออภัยค่ะ ตอนนี้ผู้ช่วย AI ไม่พร้อมใช้งานชั่วคราว กรุณาลองใหม่อีกครั้งภายหลัง";

/** Shown when a request is rejected for hitting the rate limit. */
export const AI_RATE_LIMITED_MESSAGE =
  "คุณส่งคำถามถี่เกินไป กรุณารอสักครู่แล้วลองใหม่อีกครั้งค่ะ";
