import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import RecruitmentPageShell from "@/components/Admin/RecruitmentPageShell";
import { logBackendForward, logApiExecution } from "@/lib/logger";

export const dynamic = "force-dynamic";

const EXPRESS_BASE_URL = process.env.EXPRESS_API_URL || "http://localhost:4002";

async function getSession(token: string) {
  const start = Date.now();
  const targetUrl = `${EXPRESS_BASE_URL}/api/auth/me`;
  logBackendForward("GET", "RSC /admin/recruitment", targetUrl);
  try {
    const res = await fetch(targetUrl, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    logApiExecution("GET", "/api/auth/me", res.status, Date.now() - start, "Session verified");
    if (!res.ok) return null;
    return res.json();
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    logApiExecution("GET", "/api/auth/me", 500, Date.now() - start, msg);
    return null;
  }
}

async function getApplicants(token: string, dept?: string) {
  const start = Date.now();
  const url = new URL(`${EXPRESS_BASE_URL}/api/applicants`);
  if (dept) url.searchParams.set("dept", dept);
  url.searchParams.set("limit", "500");
  logBackendForward("GET", "RSC /admin/recruitment", url.toString());
  try {
    const res = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    const data = res.ok ? await res.json() : { applicants: [], total: 0 };
    logApiExecution(
      "GET",
      "/api/applicants",
      res.status,
      Date.now() - start,
      `Loaded ${data.applicants?.length || 0} applicants`
    );
    return data;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    logApiExecution("GET", "/api/applicants", 500, Date.now() - start, msg);
    return { applicants: [], total: 0 };
  }
}

async function getAdmins(token: string) {
  const start = Date.now();
  const targetUrl = `${EXPRESS_BASE_URL}/api/auth/admins`;
  logBackendForward("GET", "RSC /admin/recruitment", targetUrl);
  try {
    const res = await fetch(targetUrl, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    const data = res.ok ? await res.json() : [];
    logApiExecution(
      "GET",
      "/api/auth/admins",
      res.status,
      Date.now() - start,
      `Loaded ${data.length || 0} admins`
    );
    return data;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    logApiExecution("GET", "/api/auth/admins", 500, Date.now() - start, msg);
    return [];
  }
}

export default async function RecruitmentAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ dept?: string }>;
}) {
  const sp = await searchParams;
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_jwt")?.value;
  if (!token) redirect("/admin/login");

  const session = await getSession(token);
  if (!session) redirect("/admin/login");

  const [{ applicants, total }, admins] = await Promise.all([
    getApplicants(token, sp.dept),
    session.role === "super_admin" ? getAdmins(token) : Promise.resolve([]),
  ]);

  return (
    <RecruitmentPageShell
      initialApplicants={applicants}
      total={total}
      session={session}
      admins={admins}
      token={token}
      activeDept={sp.dept || ""}
    />
  );
}
