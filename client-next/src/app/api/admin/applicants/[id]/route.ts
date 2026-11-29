import { NextRequest } from "next/server";
import { forwardAdminToExpress } from "../../_expressProxy";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return forwardAdminToExpress(`/api/applicants/${id}`, {
    method: "DELETE",
    errorLabel: "Proxy delete applicant",
  });
}
