import { getSupabaseAdmin, supabase } from "./supabase";
import { SITE_NAME, SITE_URL } from "./site";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type SubscribeResult =
  | { ok: true; status: "subscribed" | "already" }
  | { ok: false; error: string; status?: number };

export async function subscribeEmail(
  rawEmail: string,
  source = "website",
): Promise<SubscribeResult> {
  const email = rawEmail.trim().toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return { ok: false, error: "Enter a valid email address.", status: 400 };
  }

  const client = getSupabaseAdmin() ?? supabase;
  if (!client) {
    return { ok: false, error: "Newsletter is not configured yet.", status: 503 };
  }

  const { error } = await client.from("newsletter_subscribers").insert({
    email,
    source: source.slice(0, 60),
  });

  if (error) {
    // 23505 = unique_violation: already on the list.
    if (error.code === "23505") return { ok: true, status: "already" };
    return { ok: false, error: "Could not subscribe right now.", status: 500 };
  }
  return { ok: true, status: "subscribed" };
}

export async function unsubscribeByToken(token: string): Promise<boolean> {
  if (!/^[0-9a-f-]{36}$/i.test(token)) return false;
  const admin = getSupabaseAdmin();
  if (!admin) return false;
  const { error } = await admin
    .from("newsletter_subscribers")
    .update({ unsubscribed_at: new Date().toISOString() })
    .eq("unsubscribe_token", token)
    .is("unsubscribed_at", null);
  return !error;
}

export type NewsletterBlogRow = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  image: string | null;
  created_at: string;
};

export type SendNewsletterResult = {
  ok: boolean;
  reason?: string;
  posts?: number;
  subscribers?: number;
  sent?: number;
  failed?: number;
  error?: string;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function absoluteUrl(pathOrUrl: string | null | undefined): string | undefined {
  if (!pathOrUrl) return undefined;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${SITE_URL}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}

function buildDigestHtml(
  posts: NewsletterBlogRow[],
  unsubscribeUrl: string,
): string {
  const cards = posts
    .map((post) => {
      const href = `${SITE_URL}/stories/${encodeURIComponent(post.slug)}`;
      const image = absoluteUrl(post.image);
      const excerpt = post.excerpt?.trim() ?? "";
      return `
        <tr><td style="padding:0 0 22px;">
          <a href="${href}" style="text-decoration:none;color:inherit;display:block;border:1px solid #e6e6e8;border-radius:16px;overflow:hidden;background:#ffffff;">
            ${
              image
                ? `<img src="${escapeHtml(image)}" alt="" width="560" style="display:block;width:100%;max-width:560px;height:auto;" />`
                : ""
            }
            <span style="display:block;padding:18px 20px 20px;">
              <span style="display:block;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#e10600;margin-bottom:6px;">${SITE_NAME}</span>
              <span style="display:block;font-size:20px;line-height:1.25;font-weight:700;color:#111113;margin-bottom:8px;">${escapeHtml(post.title)}</span>
              ${
                excerpt
                  ? `<span style="display:block;font-size:14px;line-height:1.55;color:#55555c;margin-bottom:14px;">${escapeHtml(excerpt.slice(0, 220))}</span>`
                  : ""
              }
              <span style="display:inline-block;background:#111113;color:#ffffff;font-size:12px;font-weight:600;padding:9px 14px;border-radius:999px;">Read the story →</span>
            </span>
          </a>
        </td></tr>`;
    })
    .join("");

  const latest = posts[posts.length - 1];
  const subject = `New on ${SITE_NAME}: ${latest?.title ?? "fresh paddock stories"}`;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f5;padding:28px 12px;">
    <tr><td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="width:100%;max-width:560px;">
        <tr><td style="padding:0 0 18px;">
          <span style="font-size:13px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#e10600;">${SITE_NAME}</span>
          <h1 style="margin:6px 0 0;font-size:26px;line-height:1.1;color:#111113;">New from the paddock</h1>
          <p style="margin:8px 0 0;font-size:14px;line-height:1.5;color:#55555c;">Freshly published stories from ${SITE_NAME}.</p>
        </td></tr>
        ${cards}
        <tr><td style="padding:4px 0 0;text-align:center;font-size:11px;line-height:1.6;color:#8a8a93;">
          You're getting this because you subscribed at f1paddocksl.com.<br />
          <a href="${escapeHtml(unsubscribeUrl)}" style="color:#8a8a93;text-decoration:underline;">Unsubscribe</a>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function buildDigestText(posts: NewsletterBlogRow[], unsubscribeUrl: string): string {
  const lines = posts.map(
    (p) =>
      `${p.title}\n${SITE_URL}/stories/${encodeURIComponent(p.slug)}\n${
        p.excerpt ? `${p.excerpt.trim().slice(0, 200)}\n` : ""
      }`,
  );
  return [
    `New from ${SITE_NAME}`,
    "",
    lines.join("\n"),
    "",
    `Unsubscribe: ${unsubscribeUrl}`,
  ].join("\n");
}

async function sendViaResend(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
  unsubscribeUrl: string;
}): Promise<{ ok: true; id?: string } | { ok: false; error: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { ok: false, error: "RESEND_API_KEY is not set" };
  const from = process.env.NEWSLETTER_FROM || `${SITE_NAME} <onboarding@resend.dev>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: params.subject,
        html: params.html,
        text: params.text,
        headers: {
          "List-Unsubscribe": `<${params.unsubscribeUrl}>`,
        },
      }),
    });
    const json = (await res.json().catch(() => ({}))) as {
      id?: string;
      message?: string;
      error?: { message?: string };
    };
    if (!res.ok) {
      return {
        ok: false,
        error: json.error?.message || json.message || `Resend error ${res.status}`,
      };
    }
    return { ok: true, id: json.id };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Resend request failed",
    };
  }
}

/**
 * Sends one digest email for all recently published blog posts that haven't
 * been sent yet, then marks those posts as sent.
 */
export async function sendPendingBlogsNewsletter(): Promise<SendNewsletterResult> {
  const admin = getSupabaseAdmin();
  if (!admin) {
    return { ok: false, reason: "supabase_not_configured" };
  }

  const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const { data: postRows, error: postError } = await admin
    .from("blogs")
    .select("id,title,slug,excerpt,image,created_at")
    .eq("published", true)
    .is("newsletter_sent_at", null)
    .gte("created_at", cutoff)
    .order("created_at", { ascending: true })
    .limit(8);

  if (postError) {
    return { ok: false, reason: "blogs_query_failed", error: postError.message };
  }
  const posts = (postRows ?? []) as NewsletterBlogRow[];
  if (posts.length === 0) {
    return { ok: true, reason: "no_new_posts", posts: 0, sent: 0 };
  }

  const { data: subscriberRows, error: subError } = await admin
    .from("newsletter_subscribers")
    .select("email,unsubscribe_token")
    .is("unsubscribed_at", null);
  if (subError) {
    return {
      ok: false,
      reason: "subscribers_query_failed",
      error: subError.message,
      posts: posts.length,
    };
  }
  const subscribers = (subscriberRows ?? []) as {
    email: string;
    unsubscribe_token: string;
  }[];

  if (!process.env.RESEND_API_KEY) {
    return {
      ok: false,
      reason: "email_not_configured",
      posts: posts.length,
      subscribers: subscribers.length,
      sent: 0,
    };
  }

  const markSent = async () => {
    const ids = posts.map((p) => p.id);
    await admin
      .from("blogs")
      .update({ newsletter_sent_at: new Date().toISOString() })
      .in("id", ids);
  };

  if (subscribers.length === 0) {
    await markSent();
    return {
      ok: true,
      reason: "no_subscribers",
      posts: posts.length,
      subscribers: 0,
      sent: 0,
    };
  }

  const latest = posts[posts.length - 1];
  const subject = `New on ${SITE_NAME}: ${latest?.title ?? "fresh paddock stories"}`;
  let sent = 0;
  let failed = 0;
  let firstError: string | undefined;

  // Small batches to stay comfortably inside provider rate limits.
  const BATCH = 8;
  for (let i = 0; i < subscribers.length; i += BATCH) {
    const slice = subscribers.slice(i, i + BATCH);
    const results = await Promise.all(
      slice.map(async (sub) => {
        const unsubscribeUrl = `${SITE_URL}/api/newsletter/unsubscribe?token=${encodeURIComponent(sub.unsubscribe_token)}`;
        const html = buildDigestHtml(posts, unsubscribeUrl);
        const text = buildDigestText(posts, unsubscribeUrl);
        return sendViaResend({
          to: sub.email,
          subject,
          html,
          text,
          unsubscribeUrl,
        });
      }),
    );
    for (const r of results) {
      if (r.ok) sent += 1;
      else {
        failed += 1;
        if (!firstError) firstError = r.error;
      }
    }
  }

  if (sent > 0) await markSent();

  return {
    ok: sent > 0 || failed === 0,
    reason: sent > 0 ? undefined : "send_failed",
    posts: posts.length,
    subscribers: subscribers.length,
    sent,
    failed,
    error: firstError,
  };
}
