import Link from "next/link";
import { Container } from "@/components/f1kit";
import PostCard from "@/components/PostCard";
import StorySearch from "@/components/StorySearch";
import { Badge } from "@/components/reui/badge";
import { getOwnPosts } from "@/lib/own-posts";
import { getAuthoredBlogs } from "@/lib/authored-blogs";
import { timeAgo } from "@/lib/blog";
import { CATEGORY_ORDER, getTags } from "@/lib/tags";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({ title: "The Paddock Blog", path: "/stories" });

export default async function StoriesPage({
  searchParams,
}: {
  searchParams?: Promise<{ q?: string; category?: string; tag?: string }>;
}) {
  const resolved = searchParams ? await searchParams : {};
  const query = (resolved?.q ?? "").trim();
  const category = (resolved?.category ?? "").trim();
  const tag = (resolved?.tag ?? "").trim();

  const [ownPosts, authoredBlogs] = await Promise.all([
    Promise.resolve(getOwnPosts()),
    getAuthoredBlogs(),
  ]);
  const all = [...authoredBlogs, ...ownPosts]
    .sort((a, b) => +new Date(b.pubDate) - +new Date(a.pubDate))
    .map((p) => ({ ...p, ...getTags(p.title, p.excerpt ?? "") }));

  const posts = all.filter((p) => {
    if (query && !`${p.title} ${p.excerpt ?? ""}`.toLowerCase().includes(query.toLowerCase()))
      return false;
    if (category && p.category !== category) return false;
    if (tag && !p.tags.includes(tag)) return false;
    return true;
  });

  const categories = CATEGORY_ORDER.filter((c) => all.some((p) => p.category === c));
  const topTags = Array.from(new Set(all.flatMap((p) => p.tags))).slice(0, 10);
  const filtered = Boolean(query || category || tag);

  const hrefFor = (next: { category?: string; tag?: string }) => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (next.category) params.set("category", next.category);
    if (next.tag) params.set("tag", next.tag);
    const qs = params.toString();
    return qs ? `/stories?${qs}` : "/stories";
  };

  return (
    <main className="relative isolate w-full overflow-hidden">
      {/* Soft radial backdrop from the reference layout */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-70">
        <div className="absolute left-1/2 top-0 h-[720px] w-[880px] -translate-x-1/2 -translate-y-1/3 -rotate-45 rounded-full bg-[radial-gradient(68.54%_68.72%_at_55.02%_31.46%,color-mix(in_oklab,var(--foreground)_6%,transparent)_0,color-mix(in_oklab,var(--foreground)_2%,transparent)_50%,transparent_80%)]" />
        <div className="absolute left-1/2 top-0 h-[720px] w-[320px] -translate-x-1/4 -translate-y-1/2 -rotate-45 rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,color-mix(in_oklab,var(--foreground)_4%,transparent)_0,transparent_100%)]" />
      </div>

      <Container className="flex flex-col gap-10 pb-10 pt-14 md:pt-20">
        <div className="flex flex-col gap-3">
          <h1 className="m-0 max-w-[20ch] font-heading-big text-[clamp(34px,5vw,58px)] font-semibold leading-[1.02] tracking-[-0.02em]">
            Stories from the grid
          </h1>
          <p className="m-0 max-w-[62ch] text-base leading-relaxed text-muted-foreground">
            Race analysis, paddock tales and the 2026 season written out in full — in Sinhala and
            English.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <StorySearch initial={query} />
          <span className="text-[13px] text-muted-foreground">
            {filtered ? (
              <>
                {posts.length} {posts.length === 1 ? "story" : "stories"} matching
                {category && (
                  <span className="font-medium text-foreground"> {category}</span>
                )}
                {tag && <span className="font-medium text-foreground"> #{tag}</span>}
                {query && <span className="font-medium text-foreground"> “{query}”</span>} ·{" "}
                <Link href="/stories" className="text-f1red hover:underline">
                  clear
                </Link>
              </>
            ) : (
              `${posts.length} ${posts.length === 1 ? "story" : "stories"}`
            )}
          </span>
        </div>

        {categories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <Link href={hrefFor({})} aria-current={!category ? "page" : undefined}>
              <Badge
                variant={!category ? "default" : "outline"}
                size="xl"
                radius="full"
                className="transition-colors duration-200 hover:bg-foreground/90"
              >
                All stories
              </Badge>
            </Link>
            {categories.map((c) => (
              <Link key={c} href={hrefFor({ category: c })} aria-current={category === c ? "page" : undefined}>
                <Badge
                  variant={category === c ? "default" : "outline"}
                  size="xl"
                  radius="full"
                  className="transition-colors duration-200 hover:bg-foreground/90"
                >
                  {c}
                </Badge>
              </Link>
            ))}
          </div>
        )}

        {topTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Tags
            </span>
            {topTags.map((t) => (
              <Link key={t} href={hrefFor({ tag: t })} aria-current={tag === t ? "page" : undefined}>
                <Badge
                  variant={tag === t ? "info" : "secondary"}
                  size="sm"
                  radius="full"
                  className="transition-colors duration-200"
                >
                  #{t}
                </Badge>
              </Link>
            ))}
          </div>
        )}
      </Container>


      <Container className="pb-24 pt-2">
        {posts.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <PostCard
                key={p.id}
                href={`/stories/${p.id}`}
                image={p.image}
                category={p.category}
                tags={p.tags}
                title={p.title}
                excerpt={p.excerpt}
                author={p.author.name}
                timestamp={timeAgo(p.pubDate)}
                readTime={p.readTime}
              />
            ))}
          </div>
        ) : (
          <p className="rounded-3xl border border-dashed border-border p-16 text-center text-[15px] text-muted-foreground">
            {filtered ? "No stories match that filter." : "No posts yet — check back soon."}
          </p>
        )}
      </Container>
    </main>
  );
}
