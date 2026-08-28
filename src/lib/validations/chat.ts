import { z } from "zod";

/**
 * `useChat` + `DefaultChatTransport` POST body. We only need the message list;
 * validation is permissive about part shapes (the SDK owns that contract) but
 * bounds the size so the endpoint can't be used as an echo amplifier.
 */
const uiPartSchema = z
  .object({
    type: z.string(),
    text: z.string().max(8000).optional(),
  })
  .loose();

export const chatMessageSchema = z.object({
  id: z.string().optional(),
  role: z.enum(["system", "user", "assistant"]),
  parts: z.array(uiPartSchema).max(50),
});

export type ChatMessage = z.infer<typeof chatMessageSchema>;

export const chatRequestSchema = z
  .object({
    id: z.string().optional(),
    messages: z.array(chatMessageSchema).min(1).max(40),
  })
  .loose();

/** Latest user turn flattened to plain text, for retrieval. */
export function lastUserText(messages: ChatMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    if (messages[i].role !== "user") continue;
    return messages[i].parts
      .filter((p) => p.type === "text" && typeof p.text === "string")
      .map((p) => p.text as string)
      .join(" ")
      .trim();
  }
  return "";
}
