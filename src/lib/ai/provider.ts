import "server-only";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

/**
 * `AI_PROVIDER=openwebui` -> the org's OpenWebUI (any OpenAI-compatible endpoint).
 * Anything else (default) -> "mock": the /api/chat route streams a deterministic
 * answer built from retrieved products, so the whole flow works with no network.
 * Keys are read here, server-side only.
 */
export const AI_MODE: "openwebui" | "mock" =
  process.env.AI_PROVIDER === "openwebui" ? "openwebui" : "mock";

export const AI_MODEL = process.env.AI_MODEL ?? "llama3.1:8b";

export function getChatModel() {
  const baseURL = process.env.OPENWEBUI_API_URL;
  const apiKey = process.env.OPENWEBUI_API_KEY;
  if (!baseURL || !apiKey) {
    throw new Error(
      "OPENWEBUI_API_URL and OPENWEBUI_API_KEY are required when AI_PROVIDER=openwebui",
    );
  }
  const openwebui = createOpenAICompatible({ name: "openwebui", baseURL, apiKey });
  return openwebui(AI_MODEL);
}
