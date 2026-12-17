"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { AnimatePresence, motion, type Transition, type Variants } from "motion/react";
import { cn } from "@/lib/utils";

/* Morphing mega-menu navigation (adapted from xevrion/ui-lab).
   One spring drives size, position and caret; the panel slides between
   sections, the caret points at the active trigger, and long lists are
   keyboard navigable. */

const query = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function useReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export type NavLink = {
  title: string;
  description: string;
  href: string;
  icon: ReactNode;
  active?: boolean;
};
export type NavSection = { label: string; columns?: 1 | 2; links: NavLink[] };

const OPEN_INTENT = 80;
const CLOSE_GRACE = 180;
const SLIDE = 48;
const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];
const MORPH: Transition = { type: "spring", duration: 0.3, bounce: 0 };
const INSTANT: Transition = { duration: 0 };
const CARET = 16;

type Size = { w: number; h: number };
type Active = { index: number; center: number };

export function MorphingNav({
  sections,
  label = "Main",
  brand,
  action,
  className,
}: {
  sections: NavSection[];
  label?: string;
  brand?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  const reduce = !!useReducedMotion();
  const navRef = useRef<HTMLElement>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const measures = useRef<(HTMLDivElement | null)[]>([]);
  const panelRef = useRef<HTMLDivElement>(null);
  const afterRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<Active | null>(null);
  const [direction, setDirection] = useState(1);
  const [sizes, setSizes] = useState<Size[]>([]);
  const [navWidth, setNavWidth] = useState(0);
  const [session, setSession] = useState(0);
  const openTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const focusFirst = useRef(false);
  const latest = useRef(active);
  const panelId = useId();

  useEffect(() => {
    latest.current = active;
  });

  const centerOf = (index: number) => {
    const nav = navRef.current?.getBoundingClientRect();
    const box = triggers.current[index]?.getBoundingClientRect();
    return nav && box ? box.left - nav.left + box.width / 2 : 0;
  };

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const observer = new ResizeObserver(() => {
      setNavWidth(nav.offsetWidth);
      setSizes(
        measures.current.map((m) => ({ w: m?.offsetWidth ?? 0, h: m?.offsetHeight ?? 0 })),
      );
      setActive((a) => a && { ...a, center: centerOf(a.index) });
    });
    observer.observe(nav);
    measures.current.forEach((m) => m && observer.observe(m));
    return () => observer.disconnect();
  }, [sections]);

  useEffect(
    () => () => {
      clearTimeout(openTimer.current);
      clearTimeout(closeTimer.current);
    },
    [],
  );

  useEffect(() => {
    if (!active) return;
    const onDown = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setActive(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [active]);

  const liveLinks = () => {
    const index = latest.current?.index;
    return Array.from(
      panelRef.current?.querySelectorAll<HTMLElement>(`[data-section="${index}"] a`) ?? [],
    );
  };

  useEffect(() => {
    if (!active || !focusFirst.current) return;
    focusFirst.current = false;
    liveLinks()[0]?.focus();
  }, [active]);

  const open = (index: number) => {
    clearTimeout(openTimer.current);
    clearTimeout(closeTimer.current);
    const current = latest.current;
    if (current?.index === index) return;
    if (current) setDirection(index > current.index ? 1 : -1);
    else setSession((s) => s + 1);
    const next = { index, center: centerOf(index) };
    latest.current = next;
    setActive(next);
  };

  const close = (refocus = false) => {
    clearTimeout(openTimer.current);
    clearTimeout(closeTimer.current);
    const current = latest.current;
    latest.current = null;
    setActive(null);
    if (refocus && current) triggers.current[current.index]?.focus();
  };

  const focusTrigger = (index: number) => {
    const count = sections.length;
    triggers.current[(index + count) % count]?.focus();
  };

  const onTriggerKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      focusFirst.current = true;
      if (active?.index === index) {
        focusFirst.current = false;
        liveLinks()[0]?.focus();
      } else open(index);
    } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      focusTrigger(index + (e.key === "ArrowRight" ? 1 : -1));
    } else if (e.key === "Escape" && active) {
      e.preventDefault();
      close();
    } else if (e.key === "Tab" && !e.shiftKey && active?.index === index) {
      const first = liveLinks()[0];
      if (first) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const onPanelKeyDown = (e: React.KeyboardEvent) => {
    if (!active) return;
    const links = liveLinks();
    const at = links.indexOf(document.activeElement as HTMLElement);
    if (e.key === "Escape") {
      e.preventDefault();
      close(true);
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      links[(at + step + links.length) % links.length]?.focus();
    } else if (e.key === "Tab" && e.shiftKey && at === 0) {
      e.preventDefault();
      triggers.current[active.index]?.focus();
    } else if (e.key === "Tab" && !e.shiftKey && at === links.length - 1) {
      const next = triggers.current[active.index + 1];
      const after = afterRef.current?.querySelector<HTMLElement>("a, button");
      if (next) {
        e.preventDefault();
        next.focus();
      } else if (after) {
        e.preventDefault();
        close();
        after.focus();
      } else close();
    }
  };

  const size = active ? sizes[active.index] : undefined;
  const width = size ? Math.min(size.w, navWidth) : 0;
  const x = active ? Math.max(0, Math.min(active.center - width / 2, navWidth - width)) : 0;
  const caretX = active
    ? Math.max(12, Math.min(active.center - x - CARET / 2, width - CARET - 12))
    : 0;
  const morph = reduce ? INSTANT : MORPH;

  return (
    <nav
      ref={navRef}
      aria-label={label}
      className={cn("mnav", className)}
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch") clearTimeout(closeTimer.current);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "touch") return;
        clearTimeout(openTimer.current);
        if (latest.current) {
          clearTimeout(closeTimer.current);
          closeTimer.current = setTimeout(() => close(), CLOSE_GRACE);
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) close();
      }}
    >
      <div className="mnav-bar">
        {brand && <div className="mnav-brand">{brand}</div>}
        <ul className="mnav-list">
          {sections.map((section, index) => {
            const on = active?.index === index;
            const hasActive = section.links.some((l) => l.active);
            return (
              <li key={section.label}>
                <button
                  ref={(el) => {
                    triggers.current[index] = el;
                  }}
                  type="button"
                  aria-expanded={on}
                  aria-controls={on ? panelId : undefined}
                  onPointerEnter={(e) => {
                    if (e.pointerType === "touch") return;
                    clearTimeout(openTimer.current);
                    if (latest.current) open(index);
                    else openTimer.current = setTimeout(() => open(index), OPEN_INTENT);
                  }}
                  onPointerLeave={() => {
                    if (!latest.current) clearTimeout(openTimer.current);
                  }}
                  onClick={(e) => {
                    const keyboardOrTouch =
                      e.detail === 0 ||
                      (e.nativeEvent as PointerEvent).pointerType === "touch";
                    if (on && keyboardOrTouch) close();
                    else open(index);
                  }}
                  onFocus={() => {
                    if (latest.current && latest.current.index !== index) open(index);
                  }}
                  onKeyDown={(e) => onTriggerKeyDown(index, e)}
                  className={cn("mnav-trigger", hasActive && "mnav-trigger--active")}
                  data-active={hasActive || undefined}
                >
                  {section.label}
                  <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="m3 4.75 3 3 3-3" />
                  </svg>
                </button>
              </li>
            );
          })}
        </ul>
        {action && (
          <div ref={afterRef} className="mnav-action">
            {action}
          </div>
        )}
      </div>

      <AnimatePresence>
        {active && size && (
          <motion.div
            key={session}
            className="mnav-panel-wrap"
            initial={{ opacity: 0, scale: 0.97, x, width, height: size.h }}
            animate={{ opacity: 1, scale: 1, x, width, height: size.h }}
            exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.15, ease: EASE_OUT } }}
            transition={{
              default: morph,
              opacity: { duration: 0.2, ease: EASE_OUT },
              scale: { duration: reduce ? 0 : 0.2, ease: EASE_OUT },
            }}
            style={{ transformOrigin: `${caretX + CARET / 2}px 0px` }}
          >
            <div aria-hidden className="mnav-bridge" />
            <motion.svg
              aria-hidden
              viewBox="0 0 16 9"
              width={CARET}
              height={9}
              className="mnav-caret"
              initial={{ x: caretX }}
              animate={{ x: caretX }}
              transition={morph}
            >
              <path d="M0 9 8 1l8 8" strokeWidth={1} />
            </motion.svg>
            <div ref={panelRef} id={panelId} onKeyDown={onPanelKeyDown} className="mnav-panel">
              <AnimatePresence initial={false} custom={direction}>
                <motion.div
                  key={active.index}
                  data-section={active.index}
                  custom={direction}
                  variants={reduce ? FADE : SLIDES}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="mnav-section"
                  style={{ width }}
                >
                  <SectionLinks section={sections[active.index]} onNavigate={() => close()} />
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div aria-hidden inert className="mnav-hidden">
        {sections.map((section, index) => (
          <div
            key={section.label}
            ref={(el) => {
              measures.current[index] = el;
            }}
          >
            <SectionLinks section={section} />
          </div>
        ))}
      </div>
    </nav>
  );
}

const SLIDES: Variants = {
  enter: (dir: number) => ({ x: dir * SLIDE, opacity: 0, filter: "blur(4px)" }),
  center: {
    x: 0,
    opacity: 1,
    filter: "blur(0px)",
    transition: { duration: 0.25, ease: EASE_OUT },
  },
  exit: (dir: number) => ({
    x: -dir * SLIDE,
    opacity: 0,
    filter: "blur(4px)",
    transition: { duration: 0.18, ease: EASE_OUT },
  }),
};

const FADE: Variants = {
  enter: { opacity: 0 },
  center: { opacity: 1, transition: { duration: 0.2, ease: EASE_OUT } },
  exit: { opacity: 0, transition: { duration: 0.15, ease: EASE_OUT } },
};

function SectionLinks({
  section,
  onNavigate,
}: {
  section: NavSection;
  onNavigate?: () => void;
}) {
  return (
    <ul className="mnav-links" data-cols={section.columns === 2 ? "2" : undefined}>
      {section.links.map((link) => (
        <li key={link.href} className="min-w-0">
          <Link href={link.href} onClick={() => onNavigate?.()} className="mnav-link">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              {link.icon}
            </svg>
            <span className="min-w-0">
              <span className="mnav-link-title">{link.title}</span>
              <span className="mnav-link-desc">{link.description}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
