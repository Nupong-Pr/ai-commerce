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
import { AI_RATE_LIMITED_MESSAGE, AI_UNAVAILABLE_MESSAGE } from "@/lib/ai/copy";
import { buildMockAnswer } from "@/lib/ai/mock";
import { buildSystemPrompt } from "@/lib/ai/prompt";
import { retrieveProducts } from "@/lib/ai/retrieval";
import { pruneRateLimit, rateLimit } from "@/lib/rate-limit";
import { chatRequestSchema, lastUserText } from "@/lib/validations/chat";

// Allow streaming responses up to 30 seconds.
export const maxDuration = 30;

// Public endpoint — cap how fast one client can drive the (paid) LLM.
const RATE_LIMIT = { limit: 20, windowMs: 60_000 };

const segmenter =
  typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter("th", { granularity: "grapheme" })
    : null;

/** Split into ~24-char pieces without cutting a Thai grapheme cluster. */
function chunkText(text: string, size = 24): string[] {
  const units = segmenter
    ? Array.from(segmenter.segment(text), (s) => s.segment)
    : (text.match(/[\s\S]/gu) ?? []);
  const chunks: string[] = [];
  for (let i = 0; i < units.length; i += size) {
    chunks.push(units.slice(i, i + size).join(""));
  }
  return chunks.length ? chunks : [text];
}

/** Stream a fixed string as a single assistant text part. */
function textStreamResponse(text: string): Response {
  return createUIMessageStreamResponse({
    stream: createUIMessageStream({
      execute: ({ writer }) => {
        const id = "assistant";
        writer.write({ type: "text-start", id });
        for (const delta of chunkText(text)) {
          writer.write({ type: "text-delta", id, delta });
        }
        writer.write({ type: "text-end", id });
      },
    }),
  });
}

function clientKey(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return (
    fwd?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

export async function POST(req: Request) {
  if (Math.random() < 0.02) pruneRateLimit();
  if (!rateLimit(clientKey(req), RATE_LIMIT).ok) {
    return textStreamResponse(AI_RATE_LIMITED_MESSAGE);
  }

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

  // OpenWebUI path. Provider setup and streaming errors both surface the
  // fallback via the stream's onError, so the request never 500s.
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
      onError: () => AI_UNAVAILABLE_MESSAGE,
    }),
  });
}
