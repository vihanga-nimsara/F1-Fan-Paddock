import { NextRequest, NextResponse } from "next/server";
import { unsubscribeByToken } from "@/lib/newsletter";

export const dynamic = "force-dynamic";

function page(title: string, body: string, status = 200) {
  return new NextResponse(
    `<!doctype html><html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><title>${title}</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0b0f;color:#fff;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;padding:24px}div{max-width:420px;text-align:center}a{color:#fff;font-weight:600}</style></head><body><div><h1 style="font-size:24px;margin:0 0 10px">${title}</h1><p style="margin:0 0 18px;color:#b9b9c2;line-height:1.55">${body}</p><a href="/">Back to F1 Paddock SL</a></div></body></html>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token") ?? "";
  if (!token) return page("Invalid link", "This unsubscribe link is missing a token.", 400);
  const ok = await unsubscribeByToken(token);
  if (!ok) {
    return page(
      "Link not recognised",
      "We couldn't find that subscription. It may already be unsubscribed.",
      404,
    );
  }
  return page("You're unsubscribed", "You won't receive any more newsletter emails from us.");
}
