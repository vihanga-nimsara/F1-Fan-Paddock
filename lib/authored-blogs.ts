import type { OwnPost } from "./own-posts";
import { supabase } from "./supabase";

type AuthoredBlogRow = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  image: string | null;
  published: boolean;
  created_at: string;
  updated_at?: string | null;
  author?: string | null;
};

function estimateReadTime(content: string): string {
  const words = content
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} min read`;
}

/**
 * The desktop studio stores a small HTML subset. The website renders it with
 * `dangerouslySetInnerHTML`, so keep the allowlist in sync with
 * apps/desktop/src/renderer/src/components/RichText.tsx and strip everything
 * else here (attributes, scripts, unknown tags).
 */
const RICH_TAGS = new Set([
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "ul",
  "ol",
  "li",
  "blockquote",
  "h2",
  "h3",
  "a",
]);

const RICH_BODY = /<(p|h[23]|ul|ol|blockquote|div|br)\b/i;

function escapeAttribute(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function sanitizeRichHtml(input: string): string {
  const cleaned = input
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(
      /<(script|style|iframe|object|embed|svg|math|form|input|textarea|select|button)[\s\S]*?<\/\1\s*>/gi,
      ""
    )
    .replace(
      /<(script|style|iframe|object|embed|svg|math|form|input|textarea|select|button)\b[^>]*\/?>/gi,
      ""
    );

  return cleaned.replace(
    /<(\/?)([a-zA-Z][a-zA-Z0-9]*)([^>]*)>/g,
    (_match, closing: string, rawTag: string, rawAttrs: string) => {
      const tag = rawTag.toLowerCase();
      if (!RICH_TAGS.has(tag)) return "";
      if (closing) return `</${tag}>`;
      if (tag === "a") {
        const hrefMatch = rawAttrs.match(
          /href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i
        );
        const href = (hrefMatch?.[1] ?? hrefMatch?.[2] ?? hrefMatch?.[3] ?? "").trim();
        if (!/^(https?:|mailto:)/i.test(href)) return "";
        return `<a href="${escapeAttribute(href)}" target="_blank" rel="noopener noreferrer">`;
      }
      return `<${tag}>`;
    }
  );
}

function richHtmlToText(html: string): string {
  return html
    .replace(/<\/(p|h[23]|ul|ol|blockquote|li|div)\s*>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function toOwnPost(row: AuthoredBlogRow): OwnPost {
  const isRich = RICH_BODY.test(row.content);
  const contentHtml = isRich ? sanitizeRichHtml(row.content) : undefined;
  const plain = isRich ? richHtmlToText(contentHtml ?? "") : row.content;
  const paragraphs = plain
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  const authorName = row.author ?? "F1 Paddock SL";
  return {
    id: row.slug || row.id,
    title: row.title,
    excerpt: row.excerpt ?? "",
    content: paragraphs.length
      ? paragraphs
      : [plain],
    contentHtml,
    image: row.image ?? undefined,
    author: {
      name: authorName,
      role: "Author",
      bio: `Written by ${authorName.split("@")[0]} for F1 Paddock SL.`,
      // House posts get the F1 Paddock SL logo; named third-party authors
      // fall back to their initials.
      avatar: authorName === "F1 Paddock SL" ? "/images/Logo.png" : undefined,
    },
    pubDate: row.created_at,
    readTime: estimateReadTime(plain),
    comments: [],
  };
}

export async function getAuthoredBlogs(): Promise<OwnPost[]> {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from("blogs")
      .select("id,title,slug,excerpt,content,image,published,created_at,updated_at,author")
      .eq("published", true)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error || !data) return [];
    return (data as AuthoredBlogRow[]).map(toOwnPost);
  } catch {
    return [];
  }
}

export async function getAuthoredBlogBySlug(
  slug: string
): Promise<OwnPost | undefined> {
  if (!supabase) return undefined;
  try {
    const { data, error } = await supabase
      .from("blogs")
      .select("id,title,slug,excerpt,content,image,published,created_at,updated_at,author")
      .eq("slug", slug)
      .eq("published", true)
      .limit(1);
    if (error || !data || data.length === 0) return undefined;
    return toOwnPost(data[0] as AuthoredBlogRow);
  } catch {
    return undefined;
  }
}