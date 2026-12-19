import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const EXPRESS_BASE_URL = process.env.EXPRESS_API_URL || "http://localhost:4002";

export async function GET() {
  try {
    const res = await fetch(`${EXPRESS_BASE_URL}/api/task-submissions/configs`, {
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to load departments";
    console.error("Task configs proxy error:", err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
