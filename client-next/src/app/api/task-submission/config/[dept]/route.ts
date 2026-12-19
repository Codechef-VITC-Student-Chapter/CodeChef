import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const EXPRESS_BASE_URL = process.env.EXPRESS_API_URL || "http://localhost:4002";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ dept: string }> }
) {
  const { dept } = await params;
  try {
    const res = await fetch(
      `${EXPRESS_BASE_URL}/api/task-submissions/config/${encodeURIComponent(dept)}`,
      { cache: "no-store" }
    );
    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to load form configuration";
    console.error("Task config by dept proxy error:", err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
