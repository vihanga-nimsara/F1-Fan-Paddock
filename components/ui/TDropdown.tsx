"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/* t-dropdown: spring-scaled menu with optional nested submenu.
   Matches the F1 Paddock motion layer (.t-dropdown in app/motion.css). */

export type TMenuItem = {
  label: string;
  icon?: ReactNode;
  href?: string;
  onSelect?: () => void;
  active?: boolean;
  submenu?: { label: string; icon?: ReactNode; href?: string; onSelect?: () => void; active?: boolean }[];
};

export function TDropdown({
  label,
  items,
  triggerContent,
  className,
  menuClassName,
  align = "left",
  ariaLabel,
}: {
  label?: string;
  items: TMenuItem[];
  triggerContent?: ReactNode;
  className?: string;
  menuClassName?: string;
  align?: "left" | "right";
  ariaLabel?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [sub, setSub] = useState<number | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const graceTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(
    () => () => {
      clearTimeout(closeTimer.current);
      clearTimeout(graceTimer.current);
    },
    [],
  );

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) closeMenu();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function openMenu() {
    clearTimeout(closeTimer.current);
    setClosing(false);
    setOpen(true);
  }

  function closeMenu() {
    if (!open) return;
    setOpen(false);
    setSub(null);
    setClosing(true);
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setClosing(false), 150);
  }

  function pick(item: { onSelect?: () => void }) {
    closeMenu();
    item.onSelect?.();
  }

  const origin = align === "right" ? "top-right" : "top-left";

  return (
    <div ref={rootRef} className={cn("wrap t-wrap", className)}>
      <button
        type="button"
        className="t-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={ariaLabel ?? label}
        onClick={() => (open ? closeMenu() : openMenu())}
      >
        {triggerContent ?? label}
        <ChevronDown size={16} aria-hidden />
      </button>

      <div
        className={cn("t-dropdown menu", open && "is-open", closing && !open && "is-closing")}
        data-origin={origin}
        role="menu"
        aria-label={ariaLabel ?? label}
        style={align === "right" ? { left: "auto", right: 0, top: "calc(100% + 8px)" } : { top: "calc(100% + 8px)" }}
        onPointerLeave={(e) => {
          if (e.pointerType !== "mouse") return;
          clearTimeout(graceTimer.current);
          graceTimer.current = setTimeout(() => {
            if (sub !== null) setSub(null);
          }, 260);
        }}
      >
        {items.map((item, i) => (
          <div key={`${item.label}-${i}`} className="sub-wrap">
            {item.submenu ? (
              <>
                <button
                  type="button"
                  className={cn("item sub-trigger", sub === i && "is-active")}
                  role="menuitem"
                  aria-haspopup="menu"
                  aria-expanded={sub === i}
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse") {
                      clearTimeout(graceTimer.current);
                      setSub(i);
                    }
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSub(sub === i ? null : i);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight") {
                      e.preventDefault();
                      setSub(i);
                    }
                  }}
                >
                  {item.icon}
                  <span className="label">{item.label}</span>
                  <ChevronRight className="chev" size={16} aria-hidden />
                </button>
                <div
                  className={cn("t-dropdown menu submenu", sub === i && "is-open")}
                  role="menu"
                  aria-label={item.label}
                  data-origin={align === "right" ? "top-right" : "top-left"}
                  style={align === "right" ? { left: "auto", right: "calc(100% + 10px)", top: -6, width: 168 } : { left: "calc(100% + 10px)", top: -6, width: 168 }}
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse") clearTimeout(graceTimer.current);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowLeft") {
                      e.preventDefault();
                      setSub(null);
                    }
                  }}
                >
                  {item.submenu.map((s, j) =>
                    s.href ? (
                      <Link
                        key={`${s.label}-${j}`}
                        href={s.href}
                        className={cn("item", s.active && "is-active")}
                        role="menuitem"
                        onClick={() => closeMenu()}
                      >
                        {s.icon}
                        <span className="label">{s.label}</span>
                      </Link>
                    ) : (
                      <button
                        key={`${s.label}-${j}`}
                        type="button"
                        className={cn("item", s.active && "is-active")}
                        role="menuitem"
                        onClick={() => pick(s)}
                      >
                        {s.icon}
                        <span className="label">{s.label}</span>
                      </button>
                    ),
                  )}
                </div>
              </>
            ) : item.href ? (
              <Link
                href={item.href}
                className={cn("item", item.active && "is-active")}
                role="menuitem"
                onClick={() => closeMenu()}
              >
                {item.icon}
                <span className="label">{item.label}</span>
              </Link>
            ) : (
              <button
                type="button"
                className={cn("item", item.active && "is-active")}
                role="menuitem"
                onClick={() => pick(item)}
              >
                {item.icon}
                <span className="label">{item.label}</span>
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default TDropdown;
