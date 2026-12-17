"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, type Transition } from "framer-motion";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";

/* ── Like ──────────────────────────────────────────────────
   Heart + rolling count + bloom/firework burst. Press to like:
   the heart springs in red, a disc blooms into a ring, confetti
   spokes burst off it and the count rolls up one digit at a time.
   Likes are remembered per card in localStorage. */

const H = 44;
const RED = "#e5484d";
const CONFETTI = ["#f48ea7", "#cc8ef5", "#8ce8c3", "#91d2fa", "#f5a524", "#e5484d", "#9fc7fa"];

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const fmt = (n: number) => n.toLocaleString("en-US");

function Roll({ value, up }: { value: number; up: boolean }) {
  const chars = fmt(value).split("");
  return (
    <span className="lk-count" aria-hidden="true">
      {chars.map((c, i) => {
        const place = chars.length - 1 - i;
        if (c === ",")
          return (
            <span key={`c${place}`} className="lk-comma">
              ,
            </span>
          );
        return (
          <span key={`p${place}`} className="lk-wheel">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={c}
                className="lk-digit"
                initial={{ y: up ? "100%" : "-100%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                exit={{ y: up ? "-100%" : "100%", opacity: 0 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1], delay: place * 0.04 } as Transition}
              >
                {c}
              </motion.span>
            </AnimatePresence>
          </span>
        );
      })}
    </span>
  );
}

export const EFFECTS = ["Bloom", "Firework"] as const;

const jit = (k: number, seed: number) => {
  const x = Math.sin(k * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

function Burst({ fx, fly, ink }: { fx: string; fly: number; ink: boolean }) {
  const c = (k: number) => (ink ? "var(--lk-on)" : CONFETTI[k % CONFETTI.length]);
  const style = (o: Record<string, string | number>) => o as React.CSSProperties;

  if (fx === "Firework") {
    return (
      <>
        {Array.from({ length: 12 }, (_, k) => {
          const a = -Math.PI / 2 + (k / 11 - 0.5) * Math.PI * 1.25;
          const v = 22 + fly * 22 + jit(k, 7) * 10;
          return (
            <span key={k} className="lk-fw" style={style({ "--x": `${Math.cos(a) * v}px`, "--d": `${jit(k, 8) * 60}ms` })}>
              <i style={style({ "--y": `${Math.sin(a) * v}px`, background: c(k) })} />
            </span>
          );
        })}
      </>
    );
  }
  return (
    <>
      <span className="lk-bloom" />
      {Array.from({ length: 7 }, (_, k) => (
        <span key={k} className="lk-spoke" style={style({ "--a": `${k * (360 / 7) - 90}deg` })}>
          <i style={style({ "--c": c(k) })} />
          <i style={style({ "--c": c(k + 3) })} />
        </span>
      ))}
    </>
  );
}

export function Like({
  start = 0,
  effect = "Bloom",
  burst = 50,
  color = "Red",
  corner = H / 2,
  storageKey,
  label = "Like",
  className,
}: {
  start?: number;
  effect?: string;
  burst?: number;
  color?: string;
  corner?: number;
  storageKey?: string;
  label?: string;
  className?: string;
}) {
  const base = Math.max(0, Math.round(start));
  const [liked, setLiked] = useState(false);
  const [beat, setBeat] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!storageKey) {
      setReady(true);
      return;
    }
    try {
      setLiked(localStorage.getItem(`f1liked:${storageKey}`) === "1");
    } catch {
      /* ignore */
    }
    setReady(true);
  }, [storageKey]);

  const count = base + (liked ? 1 : 0);
  const fly = clamp(burst, 0, 100) / 100;
  const r = clamp(corner, 0, H / 2);
  const ink = color === "Ink";
  const fx = (EFFECTS as readonly string[]).includes(effect) ? effect : "Bloom";

  const press = () => {
    const next = !liked;
    setLiked(next);
    if (next) setBeat((b) => b + 1);
    if (storageKey) {
      try {
        if (next) localStorage.setItem(`f1liked:${storageKey}`, "1");
        else localStorage.removeItem(`f1liked:${storageKey}`);
      } catch {
        /* ignore */
      }
    }
  };

  return (
    <div className={cn("lk-frame", className)}>
      <button
        type="button"
        className="lk"
        data-liked={liked || undefined}
        data-color={color}
        data-fx={fx}
        aria-pressed={liked}
        aria-label={`${label}. ${fmt(count)} likes`}
        style={{ height: H, "--r": `${r}px`, "--lk-on": ink ? "currentColor" : RED } as React.CSSProperties}
        onClick={press}
      >
        <span className="lk-heart">
          <span key={liked ? `on${beat}` : "off"} className="lk-glyph" data-on={liked || undefined}>
            <Heart size={20} strokeWidth={2} fill={liked ? "currentColor" : "none"} />
          </span>
          {ready && liked && beat > 0 && fly > 0 && (
            <span key={beat} className="lk-burst" style={{ "--fly": fly } as React.CSSProperties} aria-hidden="true">
              <Burst fx={fx} fly={fly} ink={ink} />
            </span>
          )}
        </span>
        <Roll value={count} up={liked} />
      </button>
    </div>
  );
}

export default Like;
