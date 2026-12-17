import Link from "next/link";
import { Container } from "@/components/f1kit";
import PostCard from "@/components/PostCard";
import StorySearch from "@/components/StorySearch";
import { getOwnPosts } from "@/lib/own-posts";
import { getAuthoredBlogs } from "@/lib/authored-blogs";
import { timeAgo } from "@/lib/blog";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({ title: "The Paddock Blog", path: "/stories" });

export default async function StoriesPage({
  searchParams,
}: {
  searchParams?: Promise<{ q?: string }>;
}) {
  const resolved = searchParams ? await searchParams : {};
  const query = (resolved?.q ?? "").trim();

  const [ownPosts, authoredBlogs] = await Promise.all([
    Promise.resolve(getOwnPosts()),
    getAuthoredBlogs(),
  ]);
  const all = [...authoredBlogs, ...ownPosts].sort(
    (a, b) => +new Date(b.pubDate) - +new Date(a.pubDate)
  );
  const posts = query
    ? all.filter((p) =>
        `${p.title} ${p.excerpt ?? ""}`.toLowerCase().includes(query.toLowerCase()),
      )
    : all;

  return (
    <main className="relative isolate w-full overflow-hidden">
      {/* Soft radial backdrop from the reference layout */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-70">
        <div className="absolute left-1/2 top-0 h-[720px] w-[880px] -translate-x-1/2 -translate-y-1/3 -rotate-45 rounded-full bg-[radial-gradient(68.54%_68.72%_at_55.02%_31.46%,color-mix(in_oklab,var(--foreground)_6%,transparent)_0,color-mix(in_oklab,var(--foreground)_2%,transparent)_50%,transparent_80%)]" />
        <div className="absolute left-1/2 top-0 h-[720px] w-[320px] -translate-x-1/4 -translate-y-1/2 -rotate-45 rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,color-mix(in_oklab,var(--foreground)_4%,transparent)_0,transparent_100%)]" />
      </div>

      <Container className="flex flex-col gap-12 py-12 md:py-16">
        <div className="space-y-2 pt-2">
          <h1 className="m-0 font-heading-big text-4xl font-bold tracking-tight md:text-5xl">
            Stories from the grid
          </h1>
          <p className="m-0 max-w-[62ch] text-base leading-relaxed text-muted-foreground">
            Race analysis, paddock tales and the 2026 season written out in full — in Sinhala and English.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <StorySearch initial={query} />
          <span className="text-[13px] text-muted-foreground">
            {query ? (
              <>
                {posts.length} {posts.length === 1 ? "story" : "stories"} matching
                <span className="font-medium text-foreground"> “{query}”</span> ·{" "}
                <Link href="/stories" className="text-f1red hover:underline">
                  clear
                </Link>
              </>
            ) : (
              `${posts.length} ${posts.length === 1 ? "story" : "stories"}`
            )}
          </span>
        </div>
      </Container>

      <div className="h-px w-full border-b border-dashed border-border" />

      <Container className="pb-20 pt-2">
        {posts.length ? (
          <div className="grid gap-2 p-0 sm:grid-cols-2 sm:p-4 lg:grid-cols-3">
            {posts.map((p) => (
              <PostCard
                key={p.id}
                href={`/stories/${p.id}`}
                image={p.image}
                tag="Paddock"
                title={p.title}
                excerpt={p.excerpt}
                author={p.author.name}
                timestamp={timeAgo(p.pubDate)}
                readTime={p.readTime}
              />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-border p-14 text-center text-[15px] text-muted-foreground">
            {query ? `No stories match “${query}”.` : "No posts yet — check back soon."}
          </p>
        )}
      </Container>
    </main>
  );
}
