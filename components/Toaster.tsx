"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, X } from "lucide-react";

export type ToastItem = { id: number; title: string; description?: string };

type ToastInput = { title: string; description?: string };

let listeners: ((toasts: ToastItem[]) => void)[] = [];
let current: ToastItem[] = [];
let counter = 0;

function emit() {
  listeners.forEach((l) => l(current));
}

export const toastManager = {
  add({ title, description }: ToastInput) {
    const id = ++counter;
    current = [...current, { id, title, description }];
    emit();
  },
  subscribe(cb: (toasts: ToastItem[]) => void) {
    listeners.push(cb);
    cb(current);
    return () => {
      listeners = listeners.filter((l) => l !== cb);
    };
  },
};

const SPRING = { type: "spring" as const, stiffness: 380, damping: 34, mass: 1 };

export default function Toaster() {
  const [toasts, setToasts] = useState<ToastItem[]>(current);

  useEffect(() => toastManager.subscribe(setToasts), []);

  const remove = (id: number) =>
    setToasts((list) => list.filter((t) => t.id !== id));

  useEffect(() => {
    if (!toasts.length) return;
    const timers = toasts.map((t) =>
      window.setTimeout(() => {
        current = current.filter((x) => x.id !== t.id);
        remove(t.id);
      }, 5000),
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [toasts]);

  return (
    <div className="tst" role="region" aria-label="Notifications">
      <AnimatePresence initial={false}>
        {toasts.map((toast, i) => (
          <motion.div
            key={toast.id}
            className="tst-toast"
            data-kind="info"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: -(i * 72), scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.96 }}
            transition={SPRING}
            style={{ zIndex: toasts.length - i }}
          >
            <span className="tst-icon">
              {toast.description ? (
                <Info size={17} strokeWidth={2} aria-hidden="true" />
              ) : (
                <CheckCircle2 size={17} strokeWidth={2} aria-hidden="true" />
              )}
            </span>
            <span className="tst-text">
              <b>{toast.title}</b>
              {toast.description ? <span>{toast.description}</span> : null}
            </span>
            <button
              type="button"
              className="tst-x"
              aria-label={`Dismiss ${toast.title}`}
              onClick={() => {
                current = current.filter((x) => x.id !== toast.id);
                remove(toast.id);
              }}
            >
              <X size={16} strokeWidth={2} aria-hidden="true" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
