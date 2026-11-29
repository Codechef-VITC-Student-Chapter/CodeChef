import { NextRequest } from "next/server";
import { forwardAdminToExpress } from "../../_expressProxy";

export async function POST(req: NextRequest) {
  const body = await req.json();
  return forwardAdminToExpress("/api/auth/register", {
    method: "POST",
    body,
    errorLabel: "Proxy register admin",
  });
}
