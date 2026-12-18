import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/reui/badge";
import { SourceBadge } from "@/components/source-badge";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */

export function Container({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-[1280px] px-5 md:px-8", className)}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Brand                                                               */
/* ------------------------------------------------------------------ */

export function F1Logo({ className = "" }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/images/Logo.png"
      alt="F1 Paddock SL"
      className={cn("h-7 w-auto", className)}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Typography helpers                                                  */
/* ------------------------------------------------------------------ */

export function SectionHeading({
  title,
  description,
  action,
  className = "",
}: {
  title: string;
  eyebrow?: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex w-full flex-col gap-2 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className="flex min-w-0 flex-col gap-1.5">
        <h2 className="m-0 font-heading-big text-[clamp(22px,2.6vw,34px)] font-semibold leading-[1.05] tracking-[-0.01em] text-foreground">
          {title}
        </h2>
        {description && (
          <p className="m-0 max-w-[62ch] text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  );
}

export function Pill({
  children,
  tone = "default",
  className = "",
}: {
  children: React.ReactNode;
  tone?: "default" | "accent" | "muted";
  className?: string;
}) {
  const variant =
    tone === "accent" ? "destructive" : tone === "muted" ? "outline" : "secondary";
  return (
    <Badge
      variant={variant}
      size="lg"
      radius="full"
      className={cn("font-medium tracking-[0.02em]", className)}
    >
      {children}
    </Badge>
  );
}

/* ------------------------------------------------------------------ */
/* Media placeholder (used when no image URL is available)             */
/* ------------------------------------------------------------------ */

const FALLBACK_POOL = Array.from(
  { length: 20 },
  (_, i) => `/images/f1-${i + 1}.jpg`,
);

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export function MediaFallback({
  label,
  sublabel,
  color = "#e10600",
  className = "",
}: {
  label?: React.ReactNode;
  sublabel?: React.ReactNode;
  color?: string;
  className?: string;
}) {
  const seed = String(sublabel ?? label ?? "f1-fan-paddock");
  const img = FALLBACK_POOL[hashString(seed) % FALLBACK_POOL.length];
  return (
    <div className={cn("relative h-full w-full overflow-hidden bg-muted", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={img}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"
        aria-hidden="true"
      />
      {label && (
        <div className="absolute inset-0 flex items-center justify-center opacity-0" aria-hidden="true">
          <span className="font-heading-big text-[2.6rem] font-semibold leading-none text-white">
            {label}
          </span>
        </div>
      )}
      <span className="sr-only" style={{ color }}>
        {sublabel}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Cards                                                               */
/* ------------------------------------------------------------------ */

export function NewsCard({
  href,
  image,
  tag,
  tags,
  title,
  description,
  meta,
  color,
  contain,
  className,
}: {
  href: string;
  image?: string;
  tag?: string;
  tags?: string[];
  title: string;
  description?: string;
  meta?: React.ReactNode;
  color?: string;
  contain?: boolean;
  className?: string;
}) {
  const chips = tags?.length ? tags : tag ? [tag] : [];
  return (
    <Link
      href={href}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-foreground/20 hover:shadow-xl hover:shadow-foreground/5",
        className,
      )}
    >
      <div className={cn("relative w-full overflow-hidden bg-muted", contain ? "" : "aspect-[16/9]")}>
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt=""
            loading="lazy"
            className={
              contain
                ? "h-auto max-h-[460px] w-full object-contain"
                : "h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
            }
          />
        ) : (
          <MediaFallback label={tag?.[0]} sublabel={tag} color={color} />
        )}
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        {tag && <SourceBadge tag={tag} className="absolute left-3 top-3 z-10" />}
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-5">
        {chips.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {chips.slice(0, 3).map((t) => (
              <Badge key={t} variant="secondary" size="sm" radius="full">
                {t}
              </Badge>
            ))}
          </div>
        )}
        <h3
          className={cn(
            "m-0 font-heading-big text-[17px] font-semibold leading-snug tracking-[-0.01em] text-foreground transition-colors duration-200 group-hover:text-f1red",
            description ? "line-clamp-2" : "line-clamp-3",
          )}
        >
          {title}
        </h3>
        {description && (
          <p className="m-0 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
        {meta && (
          <div className="mt-auto flex items-center gap-2 pt-1 text-xs text-muted-foreground">
            {meta}
          </div>
        )}
      </div>
    </Link>
  );
}

export function VideoCard({
  href,
  image,
  title,
  duration,
  tag,
}: {
  href: string;
  image?: string;
  title: string;
  duration?: string;
  tag?: string;
}) {
  return (
    <Link
      href={href}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-foreground/20 hover:shadow-xl hover:shadow-foreground/5"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-muted">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
          />
        ) : (
          <MediaFallback sublabel="F1 Video" />
        )}
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-f1red/90 text-white shadow-lg transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 group-hover:bg-f1red">
            <svg viewBox="0 0 24 24" className="ml-0.5 size-5" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
        </span>
        {duration && (
          <span className="absolute bottom-2 right-2 rounded-full bg-black/80 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur">
            {duration}
          </span>
        )}
        {tag && (
          <Badge
            variant="destructive"
            size="sm"
            radius="full"
            className="absolute left-3 top-3"
          >
            {tag}
          </Badge>
        )}
      </div>
      <div className="p-4">
        <h3 className="m-0 line-clamp-2 font-heading-big text-sm font-semibold leading-snug text-foreground transition-colors duration-200 group-hover:text-f1red">
          {title}
        </h3>
      </div>
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/* Standings                                                           */
/* ------------------------------------------------------------------ */

export type StandingRow = {
  position: number;
  name: string;
  sub: string;
  points: number;
  wins?: number;
  color?: string;
  logo?: string;
  avatar?: string;
  car?: string;
  href?: string;
};

export function StandingsTable({
  rows,
  pointsLabel = "PTS",
}: {
  rows: StandingRow[];
  pointsLabel?: string;
}) {
  return (
    <div className="flex w-full flex-col gap-1.5 p-1.5">
      {rows.map((r) => (
        <Link
          key={`${r.position}-${r.name}`}
          href={r.href ?? "#"}
          className="group flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-muted"
        >
          <span className="w-7 shrink-0 text-center text-sm font-semibold tabular-nums text-muted-foreground">
            {r.position}
          </span>
          <span
            className="h-9 w-1 shrink-0 rounded-full"
            style={{ background: r.color ?? "transparent" }}
            aria-hidden="true"
          />
          <span
            className={
              r.car
                ? "flex h-9 w-[120px] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted p-1"
                : "relative size-9 shrink-0 overflow-hidden rounded-full bg-muted"
            }
          >
            {r.car ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={r.car} alt="" className="h-full w-full object-contain" />
            ) : r.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={r.avatar} alt={r.name} className="h-full w-full object-cover" />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-[11px] font-semibold text-muted-foreground">
                {r.name
                  .split(" ")
                  .map((w) => w.charAt(0))
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </span>
            )}
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-semibold leading-tight text-foreground">
              {r.name}
            </span>
            <span className="flex items-center gap-2 truncate text-[11px] tracking-[0.02em] text-muted-foreground">
              {r.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={r.logo} alt="" className="h-3 w-auto opacity-80" />
              ) : null}
              {r.sub}
            </span>
          </span>
          <span className="flex shrink-0 flex-col items-end">
            <span className="text-base font-semibold leading-none tabular-nums text-foreground">
              {r.points}
            </span>
            <span className="text-[10px] font-semibold tracking-[0.1em] text-muted-foreground">
              {pointsLabel}
            </span>
          </span>
        </Link>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

export function Hero({
  image,
  title,
  excerpt,
  primaryCta,
  primaryHref,
  secondaryCta,
  secondaryHref,
  color = "#e10600",
}: {
  image?: string;
  title: string;
  excerpt?: string;
  primaryCta?: string;
  primaryHref?: string;
  secondaryCta?: string;
  secondaryHref?: string;
  color?: string;
}) {
  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pt-4 md:px-6">
    <div className="group relative flex min-h-[520px] w-full flex-col justify-end overflow-hidden rounded-[2.5rem] md:min-h-[620px]">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(130% 110% at 80% 10%, ${color}cc 0%, #15151e 55%)`,
          }}
          aria-hidden="true"
        />
      )}
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
      <div className="relative z-10 mx-auto flex w-full max-w-[1280px] flex-col items-center gap-5 px-5 pb-12 pt-20 text-center md:px-8 md:pb-16">
        <h1 className="m-0 max-w-[18ch] font-heading-big text-[clamp(44px,8vw,110px)] font-semibold uppercase leading-[0.92] tracking-[-0.02em] text-white">
          {title}
        </h1>
        {excerpt && (
          <p className="m-0 max-w-[58ch] text-base leading-relaxed text-white/85 md:text-lg">
            {excerpt}
          </p>
        )}
        {(primaryCta || secondaryCta) && (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
            {primaryCta && (
              <Link
                href={primaryHref ?? "#"}
                className="group/cta inline-flex h-14 items-center gap-3 rounded-full bg-white pl-2 pr-5 text-sm font-semibold text-neutral-900 transition-[transform,background-color,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-f1red hover:text-white active:scale-[0.97]"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-neutral-900/10 transition-colors duration-200 group-hover/cta:bg-white/20">
                  <ArrowRight
                    className="size-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/cta:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
                {primaryCta}
              </Link>
            )}
            {secondaryCta && (
              <Link
                href={secondaryHref ?? "#"}
                className="group/cta inline-flex h-14 items-center gap-3 rounded-full bg-neutral-950/80 pl-2 pr-5 text-sm font-semibold text-white shadow-[0_18px_36px_-22px_rgba(0,0,0,0.9)] backdrop-blur transition-[transform,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-neutral-900 active:scale-[0.97]"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/10 transition-colors duration-200 group-hover/cta:bg-white/15">
                  <span className="relative flex size-2">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-f1red opacity-75" />
                    <span className="relative inline-flex size-2 rounded-full bg-f1red" />
                  </span>
                </span>
                {secondaryCta}
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Avatar                                                              */
/* ------------------------------------------------------------------ */

export function Avatar({
  name,
  className = "",
}: {
  name: string;
  className?: string;
}) {
  const initial = name.trim().charAt(0).toUpperCase();
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full bg-f1red text-sm font-semibold text-white",
        className,
      )}
    >
      {initial}
    </span>
  );
}
