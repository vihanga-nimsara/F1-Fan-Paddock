import { type NextRequest } from "next/server";
import { proxyOpenF1 } from "@/lib/openf1-proxy";

export async function GET(
  req: NextRequest,
  ctx: { params: Promise<{ path: string[] }> },
) {
  const { path } = await ctx.params;
  return proxyOpenF1(req, path.join("/"));
}
