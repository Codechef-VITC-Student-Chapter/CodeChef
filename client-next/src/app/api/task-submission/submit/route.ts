import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const EXPRESS_BASE_URL = process.env.EXPRESS_API_URL || "http://localhost:4002";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const res = await fetch(`${EXPRESS_BASE_URL}/api/task-submissions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Submission failed";
    console.error("Task submit proxy error:", err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
