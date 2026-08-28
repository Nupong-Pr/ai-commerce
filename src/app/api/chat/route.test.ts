import { beforeEach, describe, expect, it, vi } from "vitest";
import { _resetRateLimit } from "@/lib/rate-limit";
import type { RetrievedProduct } from "@/lib/ai/retrieval";

const { retrieveProducts } = vi.hoisted(() => ({ retrieveProducts: vi.fn() }));
vi.mock("@/lib/ai/retrieval", () => ({ retrieveProducts }));

const { POST } = await import("./route");

const running: RetrievedProduct = {
  id: "run1",
  name: "รองเท้าวิ่งน้ำหนักเบา",
  price: 2190,
  stock: 15,
  description: "รองเท้าวิ่งพื้นโฟมนุ่ม",
  path: "/products/run1",
};

/** Collect the assistant text out of a UI-message-stream Response. */
async function readStreamText(res: Response): Promise<string> {
  const raw = await res.text();
  let text = "";
  for (const line of raw.split("\n")) {
    const t = line.trim();
    if (!t.startsWith("data:")) continue;
    try {
      const chunk = JSON.parse(t.slice(5).trim());
      if (chunk.type === "text-delta" && typeof chunk.delta === "string") text += chunk.delta;
    } catch {
      /* non-JSON keep-alive */
    }
  }
  return text;
}

const userMsg = (text: string) => ({
  messages: [{ id: "u1", role: "user", parts: [{ type: "text", text }] }],
});

function post(body: unknown, headers: Record<string, string> = {}) {
  return POST(
    new Request("http://localhost/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify(body),
    }),
  );
}

beforeEach(() => {
  _resetRateLimit();
  retrieveProducts.mockReset();
});

describe("POST /api/chat (mock provider)", () => {
  it("streams an answer that cites the retrieved product and its link", async () => {
    retrieveProducts.mockResolvedValue([running]);
    const answer = await readStreamText(await post(userMsg("รองเท้าวิ่ง ราคาเท่าไหร่")));
    expect(retrieveProducts).toHaveBeenCalledWith("รองเท้าวิ่ง ราคาเท่าไหร่");
    expect(answer).toContain("รองเท้าวิ่งน้ำหนักเบา");
    expect(answer).toContain("/products/run1");
  });

  it("refuses politely when retrieval finds nothing", async () => {
    retrieveProducts.mockResolvedValue([]);
    const answer = await readStreamText(await post(userMsg("วันนี้อากาศเป็นยังไง")));
    expect(answer).toContain("เฉพาะคำถามเกี่ยวกับสินค้า");
  });

  it("400s an invalid body", async () => {
    retrieveProducts.mockResolvedValue([]);
    const res = await post({ messages: [] });
    expect(res.status).toBe(400);
  });

  it("rate-limits a client after 20 requests in the window", async () => {
    retrieveProducts.mockResolvedValue([running]);
    const ip = { "x-forwarded-for": "9.9.9.9" };
    for (let i = 0; i < 20; i += 1) await post(userMsg("รองเท้า"), ip);
    const answer = await readStreamText(await post(userMsg("รองเท้า"), ip));
    expect(answer).toContain("ถี่เกินไป");
    expect(retrieveProducts).toHaveBeenCalledTimes(20);
  });
});
