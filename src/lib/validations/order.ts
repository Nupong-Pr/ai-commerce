import { z } from "zod";
import { ORDER_STATUS_VALUES } from "@/lib/order-status";

const phoneRegex = /^[0-9+\-\s()]{6,20}$/;

export const shippingSchema = z.object({
  customerName: z.string().trim().min(1, "กรุณากรอกชื่อผู้รับ").max(120),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, "เบอร์โทรไม่ถูกต้อง"),
  email: z.email("อีเมลไม่ถูกต้อง").max(160).transform((v) => v.trim().toLowerCase()),
  address: z.string().trim().min(10, "กรุณากรอกที่อยู่จัดส่งให้ครบถ้วน").max(600),
  paymentMethod: z.enum(["COD", "MOCK"]).default("COD"),
});

export type ShippingInput = z.infer<typeof shippingSchema>;

export const orderItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(999),
});

export const createOrderSchema = shippingSchema.extend({
  items: z.array(orderItemSchema).min(1, "ตะกร้าว่างเปล่า").max(100),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export const updateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUS_VALUES),
});
