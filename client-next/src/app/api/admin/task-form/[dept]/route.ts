import { NextRequest } from "next/server";
import { forwardAdminToExpress } from "../../_expressProxy";

export const dynamic = "force-dynamic";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ dept: string }> }
) {
  const { dept } = await params;
  const body = await req.json();
  return forwardAdminToExpress(
    `/api/task-submissions/admin/config/${encodeURIComponent(dept)}`,
    {
      method: "PUT",
      body,
      errorLabel: "Proxy update task form config",
    }
  );
}
