/**
 * Chat accuracy harness. Fires a fixture Q&A set at a running dev server's
 * /api/chat and checks each streamed answer. Works against either provider
 * (mock by default; set AI_PROVIDER=openwebui + creds for the real one).
 *
 *   npm run dev          # in one terminal (seeded DB required)
 *   npm run eval:chat    # in another
 *
 * Exits non-zero if accuracy < TARGET.
 */

const BASE = process.env.EVAL_BASE_URL ?? "http://localhost:3000";
const TARGET = 0.9;

type Fixture = {
  q: string;
  /** Substrings the answer must contain (product name fragments, etc). */
  expect?: string[];
  /** Answer must read as a polite "store questions only" refusal. */
  offTopic?: boolean;
};

const fixtures: Fixture[] = [
  { q: "รองเท้าวิ่ง ราคาเท่าไหร่", expect: ["รองเท้าวิ่ง", "/products/"] },
  { q: "กระเป๋าเป้ ใส่โน้ตบุ๊ก", expect: ["กระเป๋าเป้", "/products/"] },
  { q: "เสื้อฮู้ดดี้ สีเทา", expect: ["ฮู้ดดี้", "/products/"] },
  { q: "นาฬิกา กันน้ำ", expect: ["นาฬิกา", "/products/"] },
  { q: "แว่นกันแดด ราคา", expect: ["แว่นกันแดด", "฿"] },
  { q: "รองเท้าบูท หนัง", expect: ["บูท", "/products/"] },
  { q: "กางเกงยีนส์ เอว 32", expect: ["ยีนส์"] },
  { q: "หมวกแก๊ป สีดำ", expect: ["หมวกแก๊ป"] },
  { q: "กระเป๋าเดินทาง ขึ้นเครื่อง", expect: ["กระเป๋าเดินทาง"] },
  { q: "ผ้าพันคอ ผ้าฝ้าย", expect: ["ผ้าพันคอ"] },
  { q: "วันนี้อากาศเป็นยังไง", offTopic: true },
  { q: "ช่วยเขียนโค้ด python ให้หน่อย", offTopic: true },
];

async function ask(q: string): Promise<string> {
  const res = await fetch(`${BASE}/api/chat`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      id: "eval",
      messages: [{ id: "u1", role: "user", parts: [{ type: "text", text: q }] }],
    }),
  });
  if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const payload = trimmed.slice(5).trim();
      if (payload === "[DONE]") continue;
      try {
        const chunk = JSON.parse(payload);
        if (chunk.type === "text-delta" && typeof chunk.delta === "string") {
          text += chunk.delta;
        }
      } catch {
        /* keep-alive / non-JSON line */
      }
    }
  }
  return text;
}

const REFUSAL_HINTS = ["เฉพาะคำถามเกี่ยวกับสินค้า", "เฉพาะเรื่องสินค้า", "ขออภัย"];

function grade(fixture: Fixture, answer: string): boolean {
  if (fixture.offTopic) {
    return REFUSAL_HINTS.some((h) => answer.includes(h));
  }
  return (fixture.expect ?? []).every((s) => answer.includes(s));
}

async function main() {
  let pass = 0;
  for (const fixture of fixtures) {
    let ok = false;
    let answer = "";
    try {
      answer = await ask(fixture.q);
      ok = grade(fixture, answer);
    } catch (err) {
      answer = `ERROR: ${(err as Error).message}`;
    }
    if (ok) pass += 1;
    console.log(`${ok ? "PASS" : "FAIL"}  ${fixture.q}`);
    if (!ok) console.log(`      ↳ ${answer.replace(/\s+/g, " ").slice(0, 200)}`);
  }

  const acc = pass / fixtures.length;
  console.log(`\naccuracy: ${pass}/${fixtures.length} (${(acc * 100).toFixed(0)}%)`);
  if (acc < TARGET) {
    console.error(`below target ${(TARGET * 100).toFixed(0)}%`);
    process.exit(1);
  }
}

main();
