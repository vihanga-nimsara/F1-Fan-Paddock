import Link from "next/link";
import { MediaFallback } from "@/components/f1kit";
import { Badge } from "@/components/reui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/* Blog card built on the shadcn Card + ReUI Badge — reference BlogSection
   proportions: 16:9 cover, meta line, two-line title, three-line excerpt,
   with the story's category and tags shown as chips. */

export default function PostCard({
  href,
  image,
  tag,
  category,
  tags,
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
  category?: string;
  tags?: string[];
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
  const chips = tags?.length ? tags : tag ? [tag] : [];

  const body = (
    <Card
      size="sm"
      className={cn(
        "group h-full gap-0 overflow-hidden rounded-3xl p-0 transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-xl hover:shadow-foreground/5 hover:ring-foreground/20",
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
        {category && (
          <Badge
            variant="destructive"
            size="lg"
            radius="full"
            className="absolute left-3 top-3 z-10 shadow-sm"
          >
            {category}
          </Badge>
        )}
      </div>

      <CardContent className="flex flex-1 flex-col gap-2.5 p-5">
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
        <h3 className="m-0 line-clamp-2 font-heading-big text-lg font-semibold leading-snug tracking-[-0.01em] text-foreground transition-colors duration-200 group-hover:text-f1red">
          {title}
        </h3>
        {excerpt && (
          <p className="m-0 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{excerpt}</p>
        )}
        {chips.length > 0 && (
          <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
            {chips.map((t) => (
              <Badge key={t} variant="secondary" size="sm" radius="full">
                {t}
              </Badge>
            ))}
          </div>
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
