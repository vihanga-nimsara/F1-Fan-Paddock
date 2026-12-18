import Link from "next/link";
import { Container, MediaFallback } from "@/components/f1kit";
import PageHeader from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/reui/badge";
import BlogList from "@/components/BlogList";
import { getBlogPosts, timeAgo } from "@/lib/blog";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "F1 News", path: "/news" });

export const dynamic = "force-dynamic";

export default async function NewsPage() {
  const posts = await getBlogPosts(13);
  const [featured, ...rest] = posts;
  const isExternal = featured?.link?.startsWith("http");

  return (
    <main className="w-full">
      <Container className="flex flex-col gap-10 pb-20 pt-10 md:pt-14">
        <PageHeader
          eyebrow="From around the paddock"
          title="Latest from"
          accent="across the web"
          description="Headlines and analysis gathered in one place — the fastest way to stay across the Formula 1 story."
        />

        {featured ? (
          <Link
            href={featured.link}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            className="group grid overflow-hidden rounded-3xl border border-border bg-card transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-foreground/20 hover:shadow-xl hover:shadow-foreground/5 md:grid-cols-2"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted md:aspect-auto md:min-h-[340px]">
              {featured.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={featured.image}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                />
              ) : (
                <MediaFallback label={featured.source?.[0]} sublabel={featured.source} />
              )}
              <Badge
                variant="destructive"
                size="lg"
                radius="full"
                className="absolute left-4 top-4 shadow-sm"
              >
                Featured · {featured.source}
              </Badge>
            </div>
            <div className="flex flex-col justify-center gap-3 p-6 md:p-10">
              <h2 className="m-0 font-heading-big text-[clamp(1.4rem,3vw,2.2rem)] font-semibold leading-[1.08] tracking-[-0.02em] transition-colors duration-200 group-hover:text-f1red">
                {featured.title}
              </h2>
              <p className="m-0 line-clamp-4 text-sm leading-relaxed text-muted-foreground">
                {featured.description}
              </p>
              <span className="text-xs font-medium text-muted-foreground">
                {featured.author} · {timeAgo(featured.pubDate)} ago
              </span>
              <Button asChild variant="outline" size="sm" className="mt-1 w-fit">
                <span>Read more</span>
              </Button>
            </div>
          </Link>
        ) : null}

        <section className="flex flex-col gap-5">
          <h2 className="m-0 font-heading-big text-2xl font-semibold tracking-[-0.02em]">
            More from the wire
          </h2>
          <BlogList posts={rest} />
        </section>
      </Container>
    </main>
  );
}
