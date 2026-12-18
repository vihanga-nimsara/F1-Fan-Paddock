import { NextResponse } from "next/server";
import { getOwnPosts } from "@/lib/own-posts";
import { getAuthoredBlogs } from "@/lib/authored-blogs";
import { getBlogPosts } from "@/lib/blog";

export const dynamic = "force-dynamic";

export type NotificationItem = {
  id: string;
  kind: "blog" | "news";
  title: string;
  detail: string;
  href: string;
  external?: boolean;
  date: string;
};

export async function GET() {
  const [authored, news] = await Promise.all([
    getAuthoredBlogs().catch(() => []),
    getBlogPosts(12).catch(() => []),
  ]);

  const blogs = [...authored, ...getOwnPosts()]
    .sort((a, b) => +new Date(b.pubDate) - +new Date(a.pubDate))
    .slice(0, 3)
    .map<NotificationItem>((p) => ({
      id: `blog:${p.id}`,
      kind: "blog",
      title: p.title,
      detail: (p.excerpt || "New paddock story").replace(/\s+/g, " ").trim(),
      href: `/stories/${p.id}`,
      date: p.pubDate,
    }));

  const newsItems = news
    .filter((n) => n.source !== "Facebook")
    .slice(0, 3)
    .map<NotificationItem>((n) => ({
      id: `news:${n.id ?? n.link}`,
      kind: "news",
      title: n.title,
      detail: n.author || n.source || "F1 news",
      href: n.link,
      external: true,
      date: n.pubDate,
    }));

  const items = [...blogs, ...newsItems].sort(
    (a, b) => +new Date(b.date) - +new Date(a.date),
  );

  return NextResponse.json({ items });
}
