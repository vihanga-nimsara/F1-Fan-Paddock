import Link from "next/link";
import { MediaFallback } from "@/components/f1kit";
import { SourceBadge } from "@/components/source-badge";
import { cn } from "@/lib/utils";

/* Blog card — modelled on the reference BlogSection item:
   soft rounded tile, 16:9 cover that scales on hover, meta line,
   two-line title and three-line description. */

export default function PostCard({
  href,
  image,
  tag,
  title,
  excerpt,
  meta,
  className,
  imageClassName,
  author,
  timestamp,
  readTime,
}: {
  href: string;
  image?: string;
  tag?: string;
  title: string;
  excerpt?: string;
  meta?: React.ReactNode;
  className?: string;
  imageClassName?: string;
  author?: string;
  timestamp?: string;
  readTime?: string;
}) {
  const external = /^https?:\/\//i.test(href);
  const inner = (
    <>
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-xl bg-muted",
          imageClassName ?? "aspect-[16/9]",
        )}
      >
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
          />
        ) : (
          <MediaFallback label={tag?.[0]} sublabel={tag} />
        )}
        {tag && <SourceBadge tag={tag} className="absolute left-3 top-3 z-10" />}
      </div>

      <div className="flex flex-col gap-2 px-2 pb-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted-foreground sm:text-xs">
          {meta ?? (
            <>
              {author && <span>by {author}</span>}
              {author && (timestamp || readTime) && (
                <span aria-hidden="true" className="size-1 rounded-full bg-muted-foreground" />
              )}
              {timestamp && <span>{timestamp}</span>}
              {timestamp && readTime && (
                <span aria-hidden="true" className="size-1 rounded-full bg-muted-foreground" />
              )}
              {readTime && <span>{readTime}</span>}
            </>
          )}
        </div>
        <h3 className="line-clamp-2 text-lg font-semibold leading-6 tracking-tight text-foreground transition-colors duration-150 group-hover:text-f1red">
          {title}
        </h3>
        {excerpt && (
          <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{excerpt}</p>
        )}
      </div>
    </>
  );

  const classes = cn(
    "group flex flex-col gap-2 rounded-xl p-2 transition-colors duration-150 hover:bg-accent/60 active:bg-accent",
    className,
  );

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={classes}>
      {inner}
    </Link>
  );
}
