import { XCard } from "@/components/ui/XCard";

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
  const authorName = author ?? "F1 Paddock SL";
  const handle =
    tag === "Facebook" ? "f1paddocksl" : authorName.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 18) || "paddock";

  return (
    <XCard
      href={href}
      authorName={authorName}
      authorHandle={handle}
      title={title}
      excerpt={excerpt}
      image={image}
      tag={tag}
      timestamp={timestamp}
      readTime={readTime}
      meta={meta}
      external={external}
      className={className}
      imageClassName={imageClassName}
    />
  );
}
