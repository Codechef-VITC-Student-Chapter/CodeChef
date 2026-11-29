import { NextRequest } from "next/server";
import { forwardAdminToExpress } from "../../../_expressProxy";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  return forwardAdminToExpress(`/api/applicants/${id}/status`, {
    method: "PATCH",
    body,
    errorLabel: "Proxy status update",
  });
}
