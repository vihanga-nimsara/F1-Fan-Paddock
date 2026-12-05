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
        <div className="mx-auto flex w-full max-w-[720px] flex-col gap-8 px-4 py-8">
          <Link
            href="/stories"
            className="flex w-fit items-center gap-2 font-display text-[12px] font-semibold uppercase tracking-[0.08em] text-pebble-80 transition-colors hover:text-f1red"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to the blog
          </Link>

          <article className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <span className="inline-flex w-fit items-center gap-2 rounded-xl bg-f1red px-2.5 py-1 font-display text-[10px] font-semibold tracking-[0.12em] text-white">
                Paddock Vlog
              </span>
              <h1 className="m-0 max-w-[40ch] font-headline text-[clamp(24px,4vw,44px)] font-semibold leading-[1.02] tracking-[-0.01em] text-pebble">
                {own.title}
              </h1>
              <p className="m-0 max-w-[60ch] text-sm leading-[1.5] text-pebble-80">
                {own.excerpt}
              </p>
            </div>

            {/* Author — who wrote the vlog */}
            <div className="flex items-center gap-3 border-y border-pebble-15 py-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-f1red font-display text-sm font-semibold text-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/favicon.svg" alt="" className="h-full w-full object-cover" />
              </span>
              <div className="flex flex-col">
                <span className="font-display text-sm font-semibold text-pebble">
                  {own.author.name}
                </span>
                <span className="text-[11px] text-pebble-80">
                  {own.author.role} · {own.readTime} · {timeAgo(own.pubDate)} ago
                </span>
              </div>
            </div>

            {/* Featured photo */}
            {photo ? (
              <div className="relative w-full overflow-hidden rounded-xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo} alt="" className="h-full w-full object-cover" />
              </div>
            ) : (
              <MediaFallback label="P" sublabel="Paddock" />
            )}

            {/* Author bio */}
            <div className="rounded-xl bg-pebble-5 p-4 text-sm leading-[1.6] text-pebble-80">
              <span className="font-display font-semibold text-pebble">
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
                    <p className="m-0 text-[16px] leading-[1.7] text-pebble">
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

  return (
    <main className="relative w-full">
      <div className="mx-auto flex w-full max-w-[720px] flex-col gap-8 px-4 py-8">
        <Link
          href="/stories"
          className="flex w-fit items-center gap-2 font-display text-[12px] font-semibold uppercase tracking-[0.08em] text-pebble-80 transition-colors hover:text-f1red"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to the blog
        </Link>

        <article className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <span className="inline-flex w-fit items-center gap-2 rounded-xl bg-f1red px-2.5 py-1 font-display text-[10px] font-semibold tracking-[0.12em] text-white">
              Facebook
            </span>
            <h1 className="m-0 max-w-[40ch] font-headline text-[clamp(24px,4vw,44px)] font-semibold leading-[1.02] tracking-[-0.01em] text-pebble">
              {post.title}
            </h1>
          </div>

          {/* Author — who wrote the blog */}
          <div className="flex items-center gap-3 border-y border-pebble-15 py-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-f1red font-display text-sm font-semibold text-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/favicon.svg"
                alt=""
                className="h-full w-full object-cover"
              />
            </span>
            <div className="flex flex-col">
              <span className="font-display text-sm font-semibold text-pebble">
                {post.author}
              </span>
              <span className="text-[11px] text-pebble-80">
                {timeAgo(post.pubDate)} ago
                {post.link && post.link !== "#" ? (
                  <>
                    {" · "}
                    <a
                      href={post.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline transition-colors hover:text-f1red"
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
            <div className="relative w-full overflow-hidden rounded-xl">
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
          <p className="m-0 whitespace-pre-line text-[16px] leading-[1.7] text-pebble">
            {post.description}
          </p>

          {/* Extra photos */}
          {photos.length > 1 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {photos.slice(1).map((img, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={i}
                  src={img}
                  alt=""
                  className="w-full rounded-xl object-cover"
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