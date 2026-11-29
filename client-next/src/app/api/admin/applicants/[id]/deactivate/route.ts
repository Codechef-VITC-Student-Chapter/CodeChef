import { NextRequest } from "next/server";
import { forwardAdminToExpress } from "../../../_expressProxy";

export async function PATCH(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return forwardAdminToExpress(`/api/applicants/${id}/deactivate`, {
    method: "PATCH",
    errorLabel: "Proxy deactivate",
  });
}
