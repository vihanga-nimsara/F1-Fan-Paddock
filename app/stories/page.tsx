import Link from "next/link";
import { Container } from "@/components/f1kit";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import PostCard from "@/components/PostCard";
import StorySearch from "@/components/StorySearch";
import { getOwnPosts } from "@/lib/own-posts";
import { getAuthoredBlogs } from "@/lib/authored-blogs";
import { timeAgo } from "@/lib/blog";
import { ArrowRight } from "lucide-react";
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
  const [featured, ...rest] = posts;

  return (
    <main className="w-full">
      <section className="bg-muted/40">
        <Container className="flex flex-col gap-10 py-14 md:py-20">
          <div className="flex flex-col gap-4">
            <h1 className="m-0 max-w-[22ch] font-heading-big text-[clamp(2.25rem,5.5vw,3.75rem)] font-bold leading-[1.02] tracking-tight">
              Stories from the grid
            </h1>
            <p className="m-0 max-w-[60ch] text-[16px] leading-relaxed text-muted-foreground">
              Race chat, behind-the-scenes tales and the 2026 story written in
              full — in Sinhala and English.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <StorySearch initial={query} />
            {query ? (
              <span className="text-[13px] text-muted-foreground">
                {posts.length} {posts.length === 1 ? "story" : "stories"} matching
                <span className="font-medium text-foreground"> “{query}”</span> ·{" "}
                <Link href="/stories" className="text-f1red hover:underline">
                  clear
                </Link>
              </span>
            ) : null}
          </div>
        </Container>
      </section>

      <Container className="flex flex-col gap-16 py-14 md:py-20">
        {featured ? (
          <article className="group grid overflow-hidden rounded-2xl border border-border bg-card transition-all duration-200 hover:shadow-xl hover:shadow-foreground/5 md:grid-cols-2">
            <Link
              href={`/stories/${featured.id}`}
              className="relative aspect-[16/10] w-full overflow-hidden bg-muted md:aspect-auto"
              aria-label={`Read ${featured.title}`}
            >
              {featured.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={featured.image}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                />
              ) : (
                <div className="absolute inset-0" />
              )}
              <Badge className="absolute left-4 top-4 bg-f1red text-white hover:bg-f1red-dark">
                Latest
              </Badge>
            </Link>
            <div className="flex flex-col justify-center gap-4 p-8 md:p-12">
              <span className="text-[13px] font-medium text-muted-foreground">
                {featured.author.name} · {timeAgo(featured.pubDate)} · {featured.readTime}
              </span>
              <h2 className="m-0 font-heading-big text-[clamp(1.5rem,3vw,2.4rem)] font-bold leading-[1.08] tracking-tight group-hover:text-f1red">
                <Link href={`/stories/${featured.id}`}>{featured.title}</Link>
              </h2>
              <p className="m-0 line-clamp-3 text-[15px] leading-relaxed text-muted-foreground">
                {featured.excerpt}
              </p>
              <Button asChild className="mt-1 w-fit gap-2 bg-f1red text-white hover:bg-f1red-dark">
                <Link href={`/stories/${featured.id}`} className="gap-1.5">
                  Read the story
                  <ArrowRight className="size-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </article>
        ) : null}

        {rest.length > 0 ? (
          <section className="flex flex-col gap-8">
            <div className="flex items-end justify-between gap-4 border-b border-border pb-4">
              <h2 className="m-0 font-heading-big text-2xl font-bold tracking-tight md:text-3xl">
                More stories
              </h2>
              <span className="text-[13px] font-medium text-muted-foreground">
                {posts.length} posts
              </span>
            </div>
            <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-3">
              {rest.map((p) => (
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
          </section>
        ) : (
          <p className="rounded-2xl border border-dashed p-14 text-center text-[15px] text-muted-foreground">
            {query ? `No stories match “${query}”.` : "No posts yet — check back soon."}
          </p>
        )}
      </Container>
    </main>
  );
}
