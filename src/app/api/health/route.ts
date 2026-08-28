import { NextResponse } from "next/server";

// Liveness probe for Docker / Dokploy. Deliberately does not touch the DB — a
// transient Postgres blip shouldn't make the orchestrator kill a healthy app.
export function GET() {
  return NextResponse.json({ ok: true }, { headers: { "cache-control": "no-store" } });
}
