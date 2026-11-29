import { NextRequest } from "next/server";
import { forwardAdminToExpress } from "../../../_expressProxy";

export async function PATCH(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return forwardAdminToExpress(`/api/auth/admins/${id}/toggle`, {
    method: "PATCH",
    errorLabel: "Proxy toggle admin",
  });
}
