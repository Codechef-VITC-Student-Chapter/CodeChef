import { forwardAdminToExpress } from "../_expressProxy";

export const dynamic = "force-dynamic";

export async function GET() {
  return forwardAdminToExpress("/api/task-submissions/admin/configs", {
    method: "GET",
    errorLabel: "Proxy get admin task configs",
  });
}
