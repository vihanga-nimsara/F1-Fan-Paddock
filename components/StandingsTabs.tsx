"use client";

import { useState } from "react";
import { StandingsTable, type StandingRow } from "@/components/f1kit";
import { Badge } from "@/components/reui/badge";
import { Frame, FramePanel } from "@/components/reui/frame";
import { cn } from "@/lib/utils";
import { Trophy, Users } from "lucide-react";

/* Pill switch between drivers and constructors, built on the ReUI Frame. */
export default function StandingsTabs({
  driverRows,
  conRows,
}: {
  driverRows: StandingRow[];
  conRows: StandingRow[];
}) {
  const [tab, setTab] = useState<"drivers" | "constructors">("drivers");

  const options = [
    { id: "drivers" as const, label: "Drivers", icon: Users },
    { id: "constructors" as const, label: "Constructors", icon: Trophy },
  ];

  return (
    <Frame className="[--frame-radius:var(--radius-2xl)]">
      <FramePanel className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/60 p-1">
            {options.map((o) => {
              const active = tab === o.id;
              return (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setTab(o.id)}
                  aria-pressed={active}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    active
                      ? "bg-f1red text-white shadow-sm"
                      : "text-muted-foreground hover:bg-background hover:text-foreground",
                  )}
                >
                  <o.icon className="size-4" aria-hidden="true" />
                  {o.label}
                </button>
              );
            })}
          </div>

          <Badge variant="outline" size="lg" radius="full">
            {tab === "drivers" ? `${driverRows.length} drivers` : `${conRows.length} teams`}
          </Badge>
        </div>

        <div className="max-h-[560px] overflow-y-auto rounded-2xl border border-border bg-card">
          <StandingsTable rows={tab === "drivers" ? driverRows : conRows} />
        </div>
      </FramePanel>
    </Frame>
  );
}
