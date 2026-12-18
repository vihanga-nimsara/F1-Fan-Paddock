"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const FAQS = [
  {
    q: "Is this an official Formula 1 site?",
    a: "No. F1 Paddock SL is an independent fan project. We aggregate public race data and publish original analysis, opinions and community stories. We are not affiliated with Formula 1, the FIA or any team.",
  },
  {
    q: "How do live timings work?",
    a: "During a session we stream sector and lap deltas as they happen, so you can follow gaps between drivers in real time. Timings are derived from the official feed and may lag a few seconds behind the broadcast.",
  },
  {
    q: "Can I submit a story?",
    a: "Yes. Any verified fan can pitch a race report, technical deep dive or opinion piece. Our editors review submissions for the blog, and the best ones land on the homepage.",
  },
  {
    q: "Where does the standings data come from?",
    a: "Driver and constructor points are pulled from the public timing API after each round and cached until the next session, so the tables always reflect the latest official results.",
  },
];

export default function FaqAccordion() {
  const [open, setOpen] = useState<number[]>([]);

  const toggle = (i: number) =>
    setOpen((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));

  return (
    <section className="flex max-w-[820px] flex-col gap-3">
      {FAQS.map((f, i) => {
        const isOpen = open.includes(i);
        return (
          <div
            key={f.q}
            className={cn(
              "overflow-hidden rounded-3xl border bg-card transition-colors duration-200",
              isOpen ? "border-foreground/20" : "border-border hover:border-foreground/15",
            )}
          >
            <button
              type="button"
              onClick={() => toggle(i)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
            >
              <span className="font-heading-big text-[15px] font-semibold tracking-[-0.01em] text-foreground">
                {f.q}
              </span>
              <ChevronDown
                className={cn(
                  "size-4 shrink-0 text-f1red transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  isOpen && "rotate-180",
                )}
                aria-hidden="true"
              />
            </button>
            <div
              className={cn(
                "grid transition-[grid-template-rows] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
              )}
            >
              <div className="overflow-hidden">
                <p className="m-0 px-5 pb-5 text-sm leading-relaxed text-muted-foreground">
                  {f.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
}
