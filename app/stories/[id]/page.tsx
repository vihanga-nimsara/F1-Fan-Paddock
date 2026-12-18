import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { MediaFallback } from "@/components/f1kit";
import { getCachedPostById } from "@/lib/blog-cache";
import { getOwnPostById } from "@/lib/own-posts";
import { getAuthoredBlogBySlug } from "@/lib/authored-blogs";
import { getComments } from "@/lib/comments";
import CommentSection from "@/components/CommentSection";
import AdSlot from "@/components/AdSlot";
import { AD_SLOTS } from "@/lib/adsense";
import { timeAgo } from "@/lib/blog";
import { getTags } from "@/lib/tags";
import { Badge } from "@/components/reui/badge";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const own = getOwnPostById(id) ?? (await getAuthoredBlogBySlug(id));
  const post = own ?? (await getCachedPostById(id));
  return pageMetadata({
    title: post ? post.title : "Blog Post",
    path: `/stories/${id}`,
    description: post
      ? "excerpt" in post
        ? post.excerpt
        : post.description
      : undefined,
  });
}

function BackLink() {
  return (
    <Link
      href="/stories"
      className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold text-muted-foreground transition-colors duration-200 hover:border-foreground/20 hover:text-foreground"
    >
      <ArrowLeft className="size-3.5" aria-hidden="true" />
      Back to the blog
    </Link>
  );
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const own = getOwnPostById(id) ?? (await getAuthoredBlogBySlug(id));
  const post = await getCachedPostById(id);
  const userComments = await getComments(id);

  if (!own && !post) notFound();

  if (own) {
    const photo = own.image;
    const { category, tags } = getTags(own.title, own.excerpt);
    const comments = [
      ...own.comments.map((c) => ({
        id: `sample-${c.id}`,
        author: c.author,
        date: c.date,
        text: c.text,
      })),
      ...userComments,
    ];
    return (
      <main className="relative w-full">
        <div className="mx-auto flex w-full max-w-[860px] flex-col gap-8 px-4 pb-20 pt-8 md:px-6 md:pt-12">
          <BackLink />

          <article className="flex flex-col gap-6">
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="destructive" size="lg" radius="full">
                  {category}
                </Badge>
                {tags.map((t) => (
                  <Badge key={t} variant="secondary" size="lg" radius="full">
                    #{t}
                  </Badge>
                ))}
              </div>
              <h1 className="m-0 max-w-[26ch] font-heading-big text-[clamp(30px,4.6vw,52px)] font-semibold leading-[1.04] tracking-[-0.025em] text-foreground">
                {own.title}
              </h1>
              <p className="m-0 max-w-[64ch] text-base leading-relaxed text-muted-foreground">
                {own.excerpt}
              </p>
            </div>

            {/* Author — who wrote the vlog */}
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-f1red text-sm font-semibold text-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/favicon.svg" alt="" className="h-full w-full object-cover" />
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="font-heading-big text-sm font-semibold text-foreground">
                  {own.author.name}
                </span>
                <span className="text-xs text-muted-foreground">
                  {own.author.role} · {own.readTime} · {timeAgo(own.pubDate)} ago
                </span>
              </div>
            </div>

            {/* Featured photo */}
            {photo ? (
              <div className="relative w-full overflow-hidden rounded-3xl border border-border">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo} alt="" className="h-full w-full object-cover" />
              </div>
            ) : (
              <MediaFallback label="P" sublabel="Paddock" />
            )}

            {/* Author bio */}
            <div className="rounded-3xl border border-border bg-muted/40 p-5 text-sm leading-relaxed text-muted-foreground">
              <span className="mb-1 block font-heading-big font-semibold text-foreground">
                About {own.author.name}
              </span>
              <span className="block">{own.author.bio}</span>
            </div>

            {/* Full text — mid-article unit sits about a third in */}
            <div className="flex flex-col gap-5">
              {own.contentHtml ? (
                <>
                  <div
                    className="own-richtext"
                    dangerouslySetInnerHTML={{ __html: own.contentHtml }}
                  />
                  <AdSlot slot={AD_SLOTS.article} className="my-2" />
                </>
              ) : (
                own.content.map((paragraph, i, all) => (
                  <div key={i} className="contents">
                    <p className="m-0 text-[16px] leading-[1.75] text-foreground">
                      {paragraph}
                    </p>
                    {i === Math.max(1, Math.floor(all.length / 3)) && (
                      <AdSlot slot={AD_SLOTS.article} className="my-2" />
                    )}
                  </div>
                ))
              )}
            </div>
          </article>

          <AdSlot slot={AD_SLOTS.article} />

          {/* Comments */}
          <CommentSection postId={own.id} initialComments={comments} />
        </div>
      </main>
    );
  }

  if (!post) notFound();

  const photos = post.images?.length
    ? post.images
    : post.image
      ? [post.image]
      : [];
  const { category, tags } = getTags(post.title, post.description);

  return (
    <main className="relative w-full">
      <div className="mx-auto flex w-full max-w-[860px] flex-col gap-8 px-4 pb-20 pt-8 md:px-6 md:pt-12">
        <BackLink />

        <article className="flex flex-col gap-6">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="destructive" size="lg" radius="full">
                {category}
              </Badge>
              {tags.map((t) => (
                <Badge key={t} variant="secondary" size="lg" radius="full">
                  #{t}
                </Badge>
              ))}
            </div>
            <h1 className="m-0 max-w-[26ch] font-heading-big text-[clamp(30px,4.6vw,52px)] font-semibold leading-[1.04] tracking-[-0.025em] text-foreground">
              {post.title}
            </h1>
          </div>

          {/* Author — who wrote the blog */}
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-f1red text-sm font-semibold text-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/favicon.svg"
                alt=""
                className="h-full w-full object-cover"
              />
            </span>
            <div className="flex flex-col gap-0.5">
              <span className="font-heading-big text-sm font-semibold text-foreground">
                {post.author}
              </span>
              <span className="text-xs text-muted-foreground">
                {timeAgo(post.pubDate)} ago
                {post.link && post.link !== "#" ? (
                  <>
                    {" · "}
                    <a
                      href={post.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-f1red underline-offset-2 hover:underline"
                    >
                      View on Facebook
                    </a>
                  </>
                ) : null}
              </span>
            </div>
          </div>

          {/* Featured photo */}
          {photos[0] ? (
            <div className="relative w-full overflow-hidden rounded-3xl border border-border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photos[0]}
                alt=""
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <MediaFallback label="F" sublabel="Facebook" />
          )}

          {/* Full text */}
          <p className="m-0 whitespace-pre-line text-[16px] leading-[1.75] text-foreground">
            {post.description}
          </p>

          {/* Extra photos */}
          {photos.length > 1 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {photos.slice(1).map((img, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={i}
                  src={img}
                  alt=""
                  className="w-full rounded-3xl border border-border object-cover"
                />
              ))}
            </div>
          ) : null}

          <AdSlot slot={AD_SLOTS.article} />
        </article>

        <AdSlot slot={AD_SLOTS.article} />

        {/* Comments */}
        <CommentSection postId={id} initialComments={userComments} />
      </div>
    </main>
  );
}
