import { NextResponse, type NextRequest } from "next/server";
import { OPENF1_ENDPOINTS, type OpenF1Endpoint } from "@/lib/openf1";

const OPENF1_BASE = "https://api.openf1.org/v1";
const OPENF1_TOKEN_URL = "https://api.openf1.org/token";

export function isOpenF1Endpoint(value: string): value is OpenF1Endpoint {
  return (OPENF1_ENDPOINTS as readonly string[]).includes(value);
}

function cacheWindow(endpoint: OpenF1Endpoint): number {
  switch (endpoint) {
    case "meetings":
    case "sessions":
    case "drivers":
    case "championship_drivers":
    case "championship_teams":
      return 300;
    default:
      return 15;
  }
}

let tokenCache: { value: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string | null> {
  if (process.env.OPENF1_ACCESS_TOKEN) {
    return process.env.OPENF1_ACCESS_TOKEN;
  }
  const username = process.env.OPENF1_USERNAME;
  const password = process.env.OPENF1_PASSWORD;
  if (!username || !password) return null;

  if (tokenCache && tokenCache.expiresAt > Date.now()) {
    return tokenCache.value;
  }

  try {
    const res = await fetch(OPENF1_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ username, password }),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      access_token?: string;
      expires_in?: number;
    };
    if (!data.access_token) return null;
    const ttl = Math.max(60, (data.expires_in ?? 3600) - 60);
    tokenCache = {
      value: data.access_token,
      expiresAt: Date.now() + ttl * 1000,
    };
    return data.access_token;
  } catch {
    return null;
  }
}

export async function proxyOpenF1(
  req: NextRequest,
  endpoint: string,
): Promise<NextResponse> {
  if (!isOpenF1Endpoint(endpoint)) {
    return NextResponse.json(
      {
        error: "Unknown OpenF1 endpoint",
        endpoint,
        available: OPENF1_ENDPOINTS,
      },
      { status: 404 },
    );
  }

  const search = req.nextUrl.search;
  const target = `${OPENF1_BASE}/${endpoint}${search}`;
  const wantsCsv = req.nextUrl.searchParams.get("csv") === "true";

  // Prefer a caller-supplied token (live sessions), then env credentials.
  const authHeader = req.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7)
    : await getAccessToken();

  try {
    const res = await fetch(target, {
      headers: {
        Accept: wantsCsv ? "text/csv" : "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      next: { revalidate: cacheWindow(endpoint) },
    });

    if (!res.ok) {
      let upstreamMessage: string | undefined;
      try {
        const body = await res.json();
        upstreamMessage =
          typeof body?.detail === "string" ? body.detail : undefined;
      } catch {
        /* non-JSON upstream error */
      }
      return NextResponse.json(
        {
          error: `OpenF1 upstream error ${res.status}`,
          ...(upstreamMessage ? { detail: upstreamMessage } : {}),
        },
        { status: res.status },
      );
    }

    if (wantsCsv) {
      const csv = await res.text();
      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Cache-Control": `public, s-maxage=${cacheWindow(endpoint)}, stale-while-revalidate=30`,
        },
      });
    }

    const data = await res.json();
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": `public, s-maxage=${cacheWindow(endpoint)}, stale-while-revalidate=30`,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "OpenF1 upstream request failed" },
      { status: 502 },
    );
  }
}
