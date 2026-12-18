"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { Badge } from "@/components/reui/badge";
import "./Carousel.css";

export type CarouselItem = {
  id: string;
  href: string;
  title: string;
  excerpt?: string;
  image?: string;
  category?: string;
  tags?: string[];
  author?: string;
  readTime?: string;
};

export type CarouselProps = {
  items: CarouselItem[];
  /** Horizontal distance (px) between adjacent cards on the ring. */
  orbit?: number;
  /** Recede depth (px) per card step. */
  depth?: number;
  /** Card corner radius (px). */
  corner?: number;
  /** Vertical lift (px) of the neighbouring cards. */
  float?: number;
  /** Downward sink (px) per card step. */
  sink?: number;
  /** Spring settle weight — lower feels tighter, higher glides longer. */
  settle?: number;
  autoplay?: boolean;
  interval?: number;
  className?: string;
  ariaLabel?: string;
};

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function mod(a: number, n: number) {
  return ((a % n) + n) % n;
}

function relativeOffset(i: number, index: number, n: number) {
  let d = mod(i - index, n);
  if (d > (n - 1) / 2) d -= n;
  return d;
}

export function Carousel({
  items,
  orbit = 150,
  depth = 65,
  corner = 16,
  float = 40,
  sink = 0,
  settle = 75,
  autoplay = true,
  interval = 4600,
  className,
  ariaLabel = "Featured stories",
}: CarouselProps) {
  const count = items.length;
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [stageW, setStageW] = useState(1100);
  const [reduced, setReduced] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragState = useRef({ active: false, startX: 0 });
  const draggedRef = useRef(false);

  const go = useCallback(
    (dir: number) => {
      if (count < 2) return;
      setIndex((i) => mod(i + dir, count));
    },
    [count],
  );

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => setStageW(el.clientWidth || 1100);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);

  useEffect(() => {
    if (!autoplay || reduced || hovered || dragging || count < 2) return;
    const t = window.setInterval(() => go(1), Math.max(2200, interval));
    return () => window.clearInterval(t);
  }, [autoplay, reduced, hovered, dragging, count, interval, go]);

  useEffect(() => {
    if (index >= count && count > 0) setIndex(0);
  }, [count, index]);

  /* Keep the whole ring inside the stage: the card width is derived
     from the measured stage so nothing ever spills past the container. */
  const narrow = stageW < 640;
  const cardW = narrow
    ? Math.round(clamp(stageW * 0.92, 220, 420))
    : Math.round(clamp(stageW * 0.38, 260, 460));
  const stepX = Math.round(cardW * (narrow ? 0.9 : 0.8));
  const depthZ = depth * 2;
  const stageH = Math.round(cardW * 0.75 + (narrow ? 78 : 112));

  const spring = useMemo(
    () => ({
      type: "spring" as const,
      stiffness: 220,
      damping: 28,
      mass: clamp(0.55 + settle / 150, 0.5, 1.4),
    }),
    [settle],
  );

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button > 0) return;
    if ((e.target as HTMLElement).closest("button")) return;
    dragState.current = { active: true, startX: e.clientX };
    draggedRef.current = false;
    setDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active) return;
    const dx = e.clientX - dragState.current.startX;
    if (Math.abs(dx) > 6) draggedRef.current = true;
    setDragX(dx);
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active) return;
    const dx = e.clientX - dragState.current.startX;
    dragState.current.active = false;
    setDragging(false);
    setDragX(0);
    if (Math.abs(dx) > 42 && count > 1) go(dx < 0 ? 1 : -1);
  };

  const onClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!draggedRef.current) return;
    e.preventDefault();
    e.stopPropagation();
    draggedRef.current = false;
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    go(e.key === "ArrowRight" ? 1 : -1);
  };

  if (count === 0) return null;

  return (
    <div className={className}>
      <div
        ref={stageRef}
        className="bc-stage"
        data-dragging={dragging || undefined}
        style={{ height: stageH }}
        role="region"
        aria-roledescription="carousel"
        aria-label={ariaLabel}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onClickCapture={onClickCapture}
        onKeyDown={onKeyDown}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
      >
        {items.map((item, i) => {
          const o = relativeOffset(i, index, count);
          const abs = Math.abs(o);
          const visible = narrow ? abs < 0.5 : abs <= 1.5;
          const isFront = o === 0;
          const x = o * stepX + dragX;
          const y = abs * sink - Math.min(abs, 1) * float * 0.22;
          const z = -abs * depthZ;
          const rotateY = o * -10;
          const scale =
            narrow || isFront
              ? 1
              : 0.88 - Math.max(0, abs - 1) * 0.12;
          const opacity = visible
            ? Math.max(0.45, 1 - Math.max(0, abs - 1) * 0.35)
            : 0;

          return (
            <div
              key={`${item.id}-${i}`}
              className="bc-slot"
              style={{
                zIndex: Math.round(100 - abs * 10),
                pointerEvents: visible ? "auto" : "none",
              }}
              aria-hidden={!visible}
            >
              <motion.div
                className="bc-card"
                data-front={isFront || undefined}
                style={{ width: cardW, borderRadius: corner }}
                initial={false}
                animate={{ x, y, z, rotateY, scale, opacity }}
                transition={
                  dragging || reduced
                    ? { duration: 0.14, ease: "easeOut" }
                    : spring
                }
              >
                <Link
                  href={item.href}
                  tabIndex={visible ? 0 : -1}
                  aria-label={item.title}
                  draggable={false}
                  className="bc-card-media"
                >
                  {item.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.image}
                      alt=""
                      loading={isFront ? "eager" : "lazy"}
                      draggable={false}
                    />
                  ) : (
                    <span className="bc-card-fallback" aria-hidden="true" />
                  )}
                  <span className="bc-card-shade" aria-hidden="true" />

                  <span className="bc-card-top">
                    {item.category && (
                      <Badge
                        variant="destructive"
                        size="sm"
                        radius="full"
                        className="shadow-sm"
                      >
                        {item.category}
                      </Badge>
                    )}
                    {isFront &&
                      item.tags?.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-black/45 px-2.5 py-1 text-[10px] font-semibold text-white/90 backdrop-blur"
                        >
                          #{tag}
                        </span>
                      ))}
                  </span>

                  <span className="bc-card-body">
                    {isFront && <span className="bc-card-title">{item.title}</span>}
                    {isFront && item.excerpt && (
                      <span className="bc-card-excerpt">{item.excerpt}</span>
                    )}
                    {isFront && (
                      <span className="bc-card-meta">
                        <span className="flex min-w-0 items-center gap-2">
                          {item.author && (
                            <span className="truncate font-medium text-white/85">
                              {item.author}
                            </span>
                          )}
                          {item.readTime && (
                            <span className="flex shrink-0 items-center gap-1">
                              <Clock className="size-3" aria-hidden="true" />
                              {item.readTime}
                            </span>
                          )}
                        </span>
                        <span className="bc-card-cta">
                          Read story
                          <ArrowRight className="size-3" aria-hidden="true" />
                        </span>
                      </span>
                    )}
                  </span>
                </Link>
              </motion.div>
            </div>
          );
        })}
      </div>

      {count > 1 && (
        <div className="bc-controls">
          <button
            type="button"
            className="bc-arrow"
            onClick={() => go(-1)}
            aria-label="Previous story"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
          </button>
          <div className="bc-dots" role="tablist" aria-label="Choose story">
            {items.map((item, i) => (
              <button
                key={`${item.id}-dot-${i}`}
                type="button"
                role="tab"
                className="bc-dot"
                aria-selected={i === index}
                aria-current={i === index ? "true" : undefined}
                aria-label={`Show story ${i + 1}`}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
          <button
            type="button"
            className="bc-arrow"
            onClick={() => go(1)}
            aria-label="Next story"
          >
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

export default Carousel;
