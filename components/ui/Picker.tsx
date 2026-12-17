"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/* Picker — a pill that fills with gradient-orb faces as you pick people.
   Adapted from reui's Assignees block for F1 Paddock. */

const RADIAL = [
  "radial-gradient(circle closest-side, #f03c97 0%, #f4518f 34%, #f97c7c 68%, #fdb06b 100%)",
  "radial-gradient(circle closest-side, #8b3cf0 0%, #a24fe6 34%, #d071c8 68%, #f6a0b8 100%)",
  "radial-gradient(circle closest-side, #3c5df0 0%, #4f7cf0 34%, #5fb0f2 68%, #7fe0f0 100%)",
  "radial-gradient(circle closest-side, #12b5a0 0%, #2fc39a 34%, #7bd88a 68%, #c8ec7a 100%)",
  "radial-gradient(circle closest-side, #ff4f6e 0%, #ff6a78 34%, #ff9a8a 68%, #ffcf9e 100%)",
  "radial-gradient(circle closest-side, #b03cf0 0%, #9c55ee 34%, #7d86f0 68%, #6fb6f6 100%)",
  "radial-gradient(circle closest-side, #10b981 0%, #26c39a 34%, #5fd6c6 68%, #9eeaf0 100%)",
  "radial-gradient(circle closest-side, #f05a1c 0%, #f47045 34%, #f7948a 68%, #f9c2c8 100%)",
];

const FACE = 28;
const LAP = 10;

export type PickPerson = { id: string; name: string; role?: string; tone?: number; image?: string };

export function Picker({
  people,
  initialPicked,
  onChange,
  storageKey,
  label = "Pick drivers",
  emptyLabel = "Unassigned",
}: {
  people: PickPerson[];
  initialPicked?: string[];
  onChange?: (picked: string[]) => void;
  storageKey?: string;
  label?: string;
  emptyLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<string[]>(() => {
    if (typeof window !== "undefined" && storageKey) {
      try {
        const raw = localStorage.getItem(`f1pick:${storageKey}`);
        if (raw) return JSON.parse(raw) as string[];
      } catch {
        /* ignore */
      }
    }
    return initialPicked ?? people.slice(0, 2).map((p) => p.id);
  });

  const persist = (next: string[]) => {
    setPicked(next);
    onChange?.(next);
    if (storageKey) {
      try {
        localStorage.setItem(`f1pick:${storageKey}`, JSON.stringify(next));
      } catch {
        /* ignore */
      }
    }
  };

  const toggle = (id: string) =>
    persist(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id]);

  const rail = !picked.length ? 0 : FACE + (picked.length - 1) * (FACE - LAP);
  const tone = (p: PickPerson, i: number) => RADIAL[(p.tone ?? i) % RADIAL.length];

  return (
    <div className="pik" style={{ "--pik-row-r": "14px" } as React.CSSProperties}>
      <button
        type="button"
        className="pik-pill"
        style={{ borderRadius: 20 }}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={label}
      >
        <span className="pik-rail" style={{ width: rail }}>
          <AnimatePresence initial={false}>
            {picked.map((id, i) => {
              const person = people.find((p) => p.id === id);
              if (!person) return null;
              const tx = i * (FACE - LAP);
              return (
                <motion.span
                  key={id}
                  className="pik-face"
                  style={{ zIndex: people.length - i }}
                  initial={{ scale: 0.2, opacity: 0, x: tx, y: -10, rotate: -22 }}
                  animate={{ scale: 1, opacity: 1, x: tx, y: 0, rotate: 0 }}
                  exit={{ scale: 0.2, opacity: 0, x: tx, y: -6, rotate: 14 }}
                  transition={{
                    type: "spring",
                    stiffness: 500,
                    damping: 18,
                    mass: 0.8,
                    x: { type: "spring", stiffness: 380, damping: 34, mass: 0.7 },
                    y: { type: "spring", stiffness: 380, damping: 34, mass: 0.7 },
                    scale: { type: "spring", stiffness: 380, damping: 34, mass: 0.7 },
                    opacity: { duration: 0.16 },
                  }}
                >
                  <span className="pik-orb" style={{ background: tone(person, people.indexOf(person)) }} />
                </motion.span>
              );
            })}
          </AnimatePresence>
        </span>

        {picked.length === 0 && <span className="pik-say">{emptyLabel}</span>}
        <ChevronDown className="pik-chev" size={16} strokeWidth={2} aria-hidden="true" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="pik-card"
            style={{ borderRadius: 20 }}
            role="listbox"
            aria-multiselectable="true"
            initial={{ opacity: 0, y: -10, scaleX: 0.86, scaleY: 0.72 }}
            animate={{ opacity: 1, y: 0, scaleX: 1, scaleY: 1 }}
            exit={{ opacity: 0, y: -8, scaleX: 0.92, scaleY: 0.86 }}
            transition={{
              type: "spring",
              stiffness: 500,
              damping: 18,
              mass: 0.9,
              opacity: { duration: 0.16 },
            }}
          >
            {people.map((p, i) => {
              const on = picked.includes(p.id);
              return (
                <motion.button
                  key={p.id}
                  type="button"
                  className={cn("pik-row")}
                  role="option"
                  aria-selected={on}
                  data-on={on || undefined}
                  onClick={() => toggle(p.id)}
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 380,
                    damping: 34,
                    mass: 0.7,
                    delay: 0.04 * i + 0.03,
                  }}
                >
                  <span className="pik-av" style={{ background: tone(p, i) }} />
                  <span className="pik-who">
                    <span className="pik-name">{p.name}</span>
                    {p.role && <span className="pik-role">{p.role}</span>}
                  </span>
                  <span className="pik-mark">
                    <AnimatePresence initial={false}>
                      {on && (
                        <motion.span
                          className="pik-tick"
                          initial={{ scale: 0.4, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.4, opacity: 0 }}
                          transition={{ type: "spring", stiffness: 500, damping: 18, mass: 0.6 }}
                        >
                          <Check size={14} strokeWidth={2} />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </span>
                </motion.button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Picker;
