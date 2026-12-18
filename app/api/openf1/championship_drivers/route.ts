import { type NextRequest } from "next/server";
import { proxyOpenF1 } from "@/lib/openf1-proxy";

export async function GET(req: NextRequest) {
  return proxyOpenF1(req, "championship_drivers");
}
