import { NextRequest, NextResponse } from "next/server";
import { sendPendingBlogsNewsletter } from "@/lib/newsletter";

export const dynamic = "force-dynamic";

function isAuthorised(req: NextRequest): boolean {
  const secret = process.env.NEWSLETTER_SECRET || process.env.CRON_SECRET;
  // Vercel Cron sends this header automatically.
  if (req.headers.get("x-vercel-cron")) return true;
  if (!secret) return true;
  const auth = req.headers.get("authorization");
  if (auth === `Bearer ${secret}`) return true;
  return req.nextUrl.searchParams.get("secret") === secret;
}

export async function POST(req: NextRequest) {
  if (!isAuthorised(req)) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }
  const result = await sendPendingBlogsNewsletter();
  return NextResponse.json(result, { status: result.ok ? 200 : 503 });
}

export async function GET(req: NextRequest) {
  return POST(req);
}
