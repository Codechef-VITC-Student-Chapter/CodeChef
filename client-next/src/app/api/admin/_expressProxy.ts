import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const EXPRESS_BASE_URL = process.env.EXPRESS_API_URL || "http://localhost:4002";

/**
 * Forwards an authenticated admin request from a Next.js API route to the Express backend
 * using the server-side `admin_jwt` httpOnly cookie.
 */
export async function forwardAdminToExpress(
  expressPath: string,
  options: {
    method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    body?: unknown;
    errorLabel?: string;
  }
) {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_jwt")?.value;

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${token}`,
    };
    const fetchInit: RequestInit = {
      method: options.method,
      headers,
      cache: "no-store",
    };

    if (options.body !== undefined) {
      headers["Content-Type"] = "application/json";
      fetchInit.body = JSON.stringify(options.body);
    }

    const res = await fetch(`${EXPRESS_BASE_URL}${expressPath}`, fetchInit);
    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Internal Server Error";
    console.error(`${options.errorLabel || "Express proxy"} error:`, err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
