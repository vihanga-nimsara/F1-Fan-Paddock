"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, Plus } from "lucide-react";
import { Frame, FramePanel } from "@/components/reui/frame";
import { cn } from "@/lib/utils";

const LIQUID = {
  type: "spring" as const,
  stiffness: 220,
  damping: 14,
  mass: 0.5,
};

const LIQUID_STILL = { ...LIQUID, stiffness: 420, damping: 30 };

const STORAGE_KEY = "favourite-drivers";
const ROW_H = 40;
const ROW_GAP = 2;
const PANEL_W = 292;
const PANEL_PAD = 20;

export type FavouriteDriver = {
  id: string;
  name: string;
  role?: string;
  image?: string;
  color?: string;
};

function DriverAvatar({
  driver,
  size = 28,
}: {
  driver: FavouriteDriver;
  size?: number;
}) {
  const initial = driver.name.trim().charAt(0).toUpperCase();
  if (driver.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={driver.image}
        alt=""
        loading="lazy"
        className="shrink-0 rounded-full bg-muted object-cover object-top"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="flex shrink-0 items-center justify-center rounded-full bg-f1red text-[11px] font-semibold text-white"
      style={{ width: size, height: size }}
    >
      {initial}
    </span>
  );
}

export default function FavouriteDrivers({
  drivers,
}: {
  drivers: FavouriteDriver[];
}) {
  const [open, setOpen] = useState(false);
  const [sink, setSink] = useState(false);
  const [picked, setPicked] = useState<string[]>(() =>
    drivers.slice(0, 2).map((d) => d.id),
  );
  const [ready, setReady] = useState(false);
  const [sayW, setSayW] = useState(116);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const sayRef = useRef<HTMLSpanElement | null>(null);
  const beat = useRef(0);

  useLayoutEffect(() => {
    const el = sayRef.current;
    if (!el) return;
    let live = true;
    const measure = () => {
      if (live) setSayW(el.offsetWidth + 1);
    };
    measure();
    document.fonts?.ready.then(measure).catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) {
          const valid: string[] = [];
          for (const entry of arr) {
            const match = drivers.find(
              (d) => d.id === entry || d.name === entry,
            );
            if (match && !valid.includes(match.id)) valid.push(match.id);
          }
          setPicked(valid);
        }
      }
    } catch {
      /* ignore */
    }
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(picked));
    } catch {
      /* ignore */
    }
  }, [picked, ready]);

  useEffect(() => () => window.clearTimeout(beat.current), []);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!e.isTrusted) return;
      const box = panelRef.current?.getBoundingClientRect();
      const on =
        !!box &&
        e.clientX >= box.left &&
        e.clientX <= box.right &&
        e.clientY >= box.top &&
        e.clientY <= box.bottom;
      if (!on) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!drivers.length) return null;

  const n = drivers.length;
  const panelH = PANEL_PAD + n * ROW_H + Math.max(0, n - 1) * ROW_GAP;
  const pillW = 18 + 8 + sayW + 34;
  const panelR = 24;
  const shutR = 20;

  const pickedDrivers = picked
    .map((id) => drivers.find((d) => d.id === id))
    .filter(Boolean) as FavouriteDriver[];

  const press = () => {
    if (open) {
      setOpen(false);
      return;
    }
    setSink(true);
    window.clearTimeout(beat.current);
    beat.current = window.setTimeout(() => {
      setSink(false);
      setOpen(true);
    }, 60);
  };

  const toggle = (id: string) => {
    setPicked((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  return (
    <Frame className="[--frame-radius:var(--radius-2xl)] h-full">
      <FramePanel className="flex h-full flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="m-0 font-heading-big text-base font-semibold tracking-[-0.01em]">
              Back your drivers
            </h3>
            <p className="mb-1 mt-1 text-[13px] leading-relaxed text-muted-foreground">
              Pick who you are backing this season.
            </p>
          </div>
          {pickedDrivers.length > 0 && (
            <span className="shrink-0 rounded-full border border-border bg-muted/50 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-muted-foreground">
              {pickedDrivers.length}/{n}
            </span>
          )}
        </div>

        <motion.div
          ref={stageRef}
          className="crt-stage"
          data-open={open || undefined}
          data-sink={sink || undefined}
          style={
            {
              "--pill-w": `${pillW}px`,
              "--crt-r": `${panelR}px`,
              "--crt-shut-r": `${shutR}px`,
            } as React.CSSProperties
          }
        >
          <div className="crt-blobs" aria-hidden="true">
            <motion.div
              className="crt-body"
              animate={{
                width: open ? PANEL_W : pillW,
                height: open ? panelH : 40,
                borderRadius: open ? panelR : shutR,
              }}
              transition={LIQUID_STILL}
            />
          </div>

          <div
            className="crt-picked"
            style={{ opacity: open ? 0 : undefined }}
            aria-hidden={open}
          >
            {pickedDrivers.length > 0 ? (
              <>
                <div className="flex -space-x-2.5">
                  {pickedDrivers.slice(0, 5).map((d) => (
                    <span
                      key={d.id}
                      className="relative inline-flex rounded-full ring-2 ring-card"
                    >
                      <DriverAvatar driver={d} size={34} />
                    </span>
                  ))}
                </div>
                <span className="text-[12px] font-medium text-muted-foreground">
                  {pickedDrivers.length === 1
                    ? `${pickedDrivers[0].name.split(" ").slice(-1)[0]} is your pick`
                    : `${pickedDrivers.length} drivers backed`}
                </span>
              </>
            ) : (
              <span className="text-[12px] text-muted-foreground">
                Tap below to lock in your drivers.
              </span>
            )}
          </div>

          <button
            type="button"
            className="crt-pill"
            onClick={press}
            aria-expanded={open}
            aria-label="Pick your favourite drivers"
          >
            <span className="crt-glyph" aria-hidden="true">
              <Plus size={16} strokeWidth={2.2} />
            </span>
            <span className="crt-say" style={{ width: sayW || undefined }}>
              <span ref={sayRef}>Back your drivers</span>
            </span>
          </button>

          <div
            ref={panelRef}
            className="crt-panel"
            aria-hidden={!open}
            style={{ width: PANEL_W, height: panelH }}
          >
            <ul className="crt-menu">
              {drivers.map((d, i) => {
                const isPicked = picked.includes(d.id);
                return (
                  <li
                    key={d.id}
                    className="crt-item"
                    style={{
                      transitionDelay: open ? `${30 + i * 22}ms` : "0ms",
                      height: ROW_H,
                    }}
                  >
                    <button
                      type="button"
                      tabIndex={open ? 0 : -1}
                      aria-pressed={isPicked}
                      onClick={() => toggle(d.id)}
                    >
                      <DriverAvatar driver={d} size={28} />
                      <span className="flex min-w-0 flex-1 flex-col items-start leading-tight">
                        <span className="max-w-full truncate text-[13px] font-semibold">
                          {d.name}
                        </span>
                        {d.role && (
                          <span className="crt-role max-w-full truncate text-[10px] font-medium">
                            {d.role}
                          </span>
                        )}
                      </span>
                      <span
                        className={cn(
                          "crt-check",
                          isPicked && "is-picked",
                        )}
                        aria-hidden="true"
                      >
                        {isPicked && <Check size={12} strokeWidth={3} />}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </motion.div>
      </FramePanel>
    </Frame>
  );
}
