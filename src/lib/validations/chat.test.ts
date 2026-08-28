import { describe, expect, it } from "vitest";
import { chatMessageSchema, chatRequestSchema, lastUserText, type ChatMessage } from "./chat";

const msg = (role: string, text: string): ChatMessage =>
  chatMessageSchema.parse({
    id: crypto.randomUUID(),
    role,
    parts: [{ type: "text", text }],
  });

describe("chatRequestSchema", () => {
  it("accepts a normal useChat body", () => {
    const r = chatRequestSchema.safeParse({
      id: "c1",
      messages: [msg("user", "รองเท้าวิ่ง")],
    });
    expect(r.success).toBe(true);
  });

  it("rejects an empty message list", () => {
    expect(chatRequestSchema.safeParse({ messages: [] }).success).toBe(false);
  });

  it("rejects an unknown role", () => {
    expect(
      chatRequestSchema.safeParse({
        messages: [{ id: "1", role: "robot", parts: [{ type: "text", text: "hi" }] }],
      }).success,
    ).toBe(false);
  });

  it("caps the number of messages", () => {
    const messages = Array.from({ length: 21 }, () => msg("user", "x"));
    expect(chatRequestSchema.safeParse({ messages }).success).toBe(false);
  });

  it("rejects an over-long text part", () => {
    const messages = [
      { id: "1", role: "user", parts: [{ type: "text", text: "x".repeat(2001) }] },
    ];
    expect(chatRequestSchema.safeParse({ messages }).success).toBe(false);
  });

  it("tolerates extra part fields the SDK adds", () => {
    const r = chatRequestSchema.safeParse({
      messages: [
        { id: "1", role: "assistant", parts: [{ type: "step-start" }] },
        { id: "2", role: "user", parts: [{ type: "text", text: "hi", state: "done" }] },
      ],
    });
    expect(r.success).toBe(true);
  });
});

describe("lastUserText", () => {
  it("returns the most recent user turn as plain text", () => {
    const messages = [
      msg("user", "สวัสดี"),
      msg("assistant", "สวัสดีค่ะ"),
      msg("user", "มีกระเป๋าเป้ไหม"),
    ];
    expect(lastUserText(messages)).toBe("มีกระเป๋าเป้ไหม");
  });

  it("joins multiple text parts", () => {
    const messages: ChatMessage[] = [
      {
        id: "1",
        role: "user",
        parts: [
          { type: "text", text: "รองเท้า" },
          { type: "text", text: "วิ่ง" },
        ],
      },
    ];
    expect(lastUserText(messages)).toBe("รองเท้า วิ่ง");
  });

  it("returns empty string when there is no user message", () => {
    expect(lastUserText([msg("assistant", "hi")])).toBe("");
  });
});
