import Link from "next/link";
import { MediaFallback } from "@/components/f1kit";
import { Badge } from "@/components/reui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/* Blog card built on the shadcn Card + ReUI Badge — reference BlogSection
   proportions: 16:9 cover, meta line, two-line title, three-line excerpt. */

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
  const body = (
    <Card
      size="sm"
      className={cn(
        "group h-full gap-0 overflow-hidden p-0 transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:ring-foreground/25",
        className,
      )}
    >
      <div className={cn("relative w-full overflow-hidden bg-muted", imageClassName ?? "aspect-[16/9]")}>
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
        {tag && (
          <Badge variant="info" size="lg" className="absolute left-3 top-3 z-10 shadow-sm backdrop-blur">
            {tag}
          </Badge>
        )}
      </div>

      <CardContent className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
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
        <h3 className="m-0 line-clamp-2 text-lg font-semibold leading-6 tracking-tight text-foreground transition-colors duration-200 group-hover:text-f1red">
          {title}
        </h3>
        {excerpt && (
          <p className="m-0 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{excerpt}</p>
        )}
      </CardContent>
    </Card>
  );

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className="block h-full">
        {body}
      </a>
    );
  }
  return (
    <Link href={href} className="block h-full">
      {body}
    </Link>
  );
}
