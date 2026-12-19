import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const EXPRESS_BASE_URL = process.env.EXPRESS_API_URL || "http://localhost:4002";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; fieldId: string }> }
) {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_jwt")?.value;
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, fieldId } = await params;
  try {
    const res = await fetch(
      `${EXPRESS_BASE_URL}/api/task-submissions/${encodeURIComponent(id)}/files/${encodeURIComponent(fieldId)}`,
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      }
    );

    if (!res.ok) {
      const data = await res.json().catch(() => ({ error: "File not found" }));
      return NextResponse.json(data, { status: res.status });
    }

    const buffer = await res.arrayBuffer();
    const contentDisposition =
      res.headers.get("content-disposition") || 'inline; filename="submission.pdf"';

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": contentDisposition,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to retrieve PDF";
    console.error("Proxy task submission PDF error:", err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
