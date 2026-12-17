import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { Like } from "@/components/ui/Like";
import { cn } from "@/lib/utils";

/* XCard — a glassy social-style story card (after the KokonutUI X post card).
   Used for every blog/story card on the site. */

export type XCardProps = {
  href: string;
  authorName?: string;
  authorHandle?: string;
  authorImage?: string;
  title: string;
  excerpt?: string;
  image?: string;
  tag?: string;
  timestamp?: string;
  readTime?: string;
  verified?: boolean;
  likeSeed?: number;
  likeKey?: string;
  external?: boolean;
  meta?: React.ReactNode;
  className?: string;
  imageClassName?: string;
};

const ORBS = [
  "radial-gradient(circle at 30% 25%, #f03c97, #f97c7c 55%, #fdb06b)",
  "radial-gradient(circle at 30% 25%, #8b3cf0, #d071c8 55%, #f6a0b8)",
  "radial-gradient(circle at 30% 25%, #3c5df0, #5fb0f2 55%, #7fe0f0)",
  "radial-gradient(circle at 30% 25%, #12b5a0, #7bd88a 55%, #c8ec7a)",
  "radial-gradient(circle at 30% 25%, #ff4f6e, #ff9a8a 55%, #ffcf9e)",
];

function hashOf(value: string) {
  let h = 0;
  for (let i = 0; i < value.length; i += 1) h = (h * 31 + value.charCodeAt(i)) % 9973;
  return h;
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function XCard({
  href,
  authorName = "F1 Paddock SL",
  authorHandle = "f1paddocksl",
  authorImage,
  title,
  excerpt,
  image,
  tag,
  timestamp,
  readTime,
  verified = true,
  likeSeed,
  likeKey,
  external,
  meta,
  className,
  imageClassName,
}: XCardProps) {
  const seed = likeSeed ?? 40 + (hashOf(title) % 240);
  const orb = ORBS[hashOf(authorName) % ORBS.length];
  const body = (
    <div
      className={cn(
        "group/x relative isolate w-full overflow-hidden rounded-2xl p-1.5",
        "bg-white/5 dark:bg-black/90",
        "bg-gradient-to-br from-black/5 to-black/[0.02] dark:from-white/[0.07] dark:to-white/[0.02]",
        "backdrop-blur-xl backdrop-saturate-[180%]",
        "border border-black/10 dark:border-white/10",
        "shadow-[0_8px_16px_rgb(0_0_0/0.10)] dark:shadow-[0_8px_16px_rgb(0_0_0/0.25)]",
        "transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5",
      )}
    >
      <div
        className={cn(
          "relative w-full rounded-xl p-5",
          "bg-gradient-to-br from-black/[0.04] to-transparent dark:from-white/[0.07] dark:to-transparent",
          "backdrop-blur-md backdrop-saturate-150",
          "border border-black/[0.05] dark:border-white/[0.08]",
          "text-black/90 dark:text-white",
          "shadow-sm",
        )}
      >
        <div className="flex gap-3">
          <div className="relative shrink-0">
            <div className="h-10 w-10 overflow-hidden rounded-full">
              {authorImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={authorImage} alt={authorName} className="h-full w-full object-cover" />
              ) : (
                <span className="xcard-orb" style={{ background: orb }} aria-hidden="true">
                  {initials(authorName)}
                </span>
              )}
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 flex-col">
                <div className="flex items-center gap-1">
                  <span className="text-[14.5px] font-semibold leading-tight text-black dark:text-white/90">
                    {authorName}
                  </span>
                  {verified && <BadgeCheck className="h-4 w-4 shrink-0 text-blue-400" aria-label="Verified" />}
                </div>
                <span className="text-[13px] text-black/60 dark:text-white/55">@{authorHandle}</span>
              </div>
              {tag && (
                <span className="shrink-0 rounded-full border border-black/10 bg-black/5 px-2.5 py-0.5 text-[11px] font-medium text-black/70 dark:border-white/10 dark:bg-white/5 dark:text-white/70">
                  {tag}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-3">
          <h3 className="xcard-clamp-3 m-0 text-[15.5px] font-medium leading-relaxed text-black dark:text-white/90">
            {title}
          </h3>
          {excerpt && (
            <p className="xcard-clamp-2 mb-0 mt-1.5 text-[13.5px] leading-relaxed text-black/65 dark:text-white/55">
              {excerpt}
            </p>
          )}
        </div>

        {image && (
          <div
            className={cn(
              "relative mt-4 w-full overflow-hidden rounded-lg border border-black/[0.06] bg-muted dark:border-white/[0.08]",
              imageClassName ?? "aspect-[16/9]",
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/x:scale-[1.03]"
            />
          </div>
        )}

        {(timestamp || readTime || meta) && (
          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-black/55 dark:text-white/50">
            {meta ?? (
              <>
                {timestamp && <span>{timestamp}</span>}
                {timestamp && readTime && <span aria-hidden="true">·</span>}
                {readTime && <span>{readTime}</span>}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      {external ? (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {body}
        </a>
      ) : (
        <Link href={href} className="block">
          {body}
        </Link>
      )}
      <div className="flex items-center justify-end px-1">
        <Like start={seed} storageKey={likeKey ?? href} corner={18} />
      </div>
    </div>
  );
}

export default XCard;
