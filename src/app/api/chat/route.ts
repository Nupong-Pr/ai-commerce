import { NextResponse } from "next/server";
import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from "ai";
import { AI_MODE, getChatModel } from "@/lib/ai/provider";
import { buildMockAnswer } from "@/lib/ai/mock";
import { buildSystemPrompt } from "@/lib/ai/prompt";
import { retrieveProducts } from "@/lib/ai/retrieval";
import { chatRequestSchema, lastUserText } from "@/lib/validations/chat";

// Allow streaming responses up to 30 seconds.
export const maxDuration = 30;

const FALLBACK =
  "ขออภัยค่ะ ตอนนี้ผู้ช่วย AI ไม่พร้อมใช้งานชั่วคราว กรุณาลองใหม่อีกครั้งภายหลัง";

/** Stream a fixed string as a single assistant text part. */
function textStreamResponse(text: string): Response {
  return createUIMessageStreamResponse({
    stream: createUIMessageStream({
      execute: ({ writer }) => {
        const id = "assistant";
        writer.write({ type: "text-start", id });
        for (const chunk of text.match(/[\s\S]{1,28}/g) ?? [text]) {
          writer.write({ type: "text-delta", id, delta: chunk });
        }
        writer.write({ type: "text-end", id });
      },
    }),
  });
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }

  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid request" }, { status: 400 });
  }

  const messages = parsed.data.messages;
  const query = lastUserText(messages);
  const products = await retrieveProducts(query);

  // Default path: deterministic, no network.
  if (AI_MODE === "mock") {
    return textStreamResponse(buildMockAnswer(query, products));
  }

  // OpenWebUI path. A provider/network failure surfaces the fallback text via
  // the stream's onError instead of 500-ing the request.
  try {
    return createUIMessageStreamResponse({
      stream: createUIMessageStream({
        execute: async ({ writer }) => {
          const result = streamText({
            model: getChatModel(),
            system: buildSystemPrompt(products),
            messages: await convertToModelMessages(messages as UIMessage[]),
          });
          writer.merge(toUIMessageStream({ stream: result.stream }));
        },
        onError: () => FALLBACK,
      }),
    });
  } catch {
    return textStreamResponse(FALLBACK);
  }
}
