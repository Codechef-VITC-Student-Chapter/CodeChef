import { NextRequest } from "next/server";
import { forwardAdminToExpress } from "../../_expressProxy";

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  return forwardAdminToExpress("/api/applicants/bulk-status", {
    method: "PATCH",
    body,
    errorLabel: "Proxy bulk-status",
  });
}
