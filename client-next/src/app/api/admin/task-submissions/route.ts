import { NextRequest } from "next/server";
import { forwardAdminToExpress } from "../_expressProxy";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const dept = req.nextUrl.searchParams.get("dept");
  const query = dept ? `?dept=${encodeURIComponent(dept)}` : "";
  return forwardAdminToExpress(`/api/task-submissions${query}`, {
    method: "GET",
    errorLabel: "Proxy get task submissions",
  });
}
