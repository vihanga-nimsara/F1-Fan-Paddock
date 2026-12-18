import { Container } from "@/components/f1kit";
import PageHeader from "@/components/PageHeader";
import { Badge } from "@/components/reui/badge";
import { getSeasonRaces } from "@/lib/f1";
import { pageMetadata } from "@/lib/seo";
import {
  ChartColumn,
  Flag,
  Newspaper,
  Play,
  RadioTower,
  type LucideIcon,
} from "lucide-react";

export const metadata = pageMetadata({ title: "Release Schedule", path: "/schedule" });

export const dynamic = "force-dynamic";

export default async function SchedulePage() {
  const races = await getSeasonRaces("2026");
  const nextRace = races.find((r) => r.status === "upcoming");

  const items: { type: string; cadence: string; icon: LucideIcon; desc: string }[] = [
    {
      type: "Weekly Verdict",
      cadence: "Every Monday",
      icon: Newspaper,
      desc: "Lap-by-lap verdicts and reaction after each race weekend.",
    },
    {
      type: "Standings Refresh",
      cadence: "After every session",
      icon: ChartColumn,
      desc: "Drivers' and constructors' standings updated from official timing.",
    },
    {
      type: "Live Dashboard",
      cadence: "During race weekends",
      icon: RadioTower,
      desc: "Real-time positions and gaps on the dashboard.",
    },
    {
      type: "Paddock Stories",
      cadence: "Daily",
      icon: Newspaper,
      desc: "Fresh F1 news from Formula1.com, ESPN F1, and BBC Sport.",
    },
    {
      type: "Race Video",
      cadence: "After the flag",
      icon: Play,
      desc: "Highlights and features added to the video section.",
    },
  ];

  return (
    <main className="relative w-full">
      <Container className="flex flex-col gap-8 pb-20 pt-10 md:pt-14">
        <PageHeader
          eyebrow="What lands when"
          title="Release"
          accent="Schedule"
          description="When new verdicts, standings, stories and videos go live during a race weekend."
        />

        <div className="flex flex-col gap-3">
          {items.map((item) => (
            <article
              key={item.type}
              className="flex items-start gap-4 rounded-3xl border border-border bg-card p-5 transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-lg hover:shadow-foreground/5"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-f1red/10">
                <item.icon className="size-5 text-f1red" aria-hidden="true" />
              </span>
              <div className="flex flex-1 flex-col gap-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="m-0 font-heading-big text-base font-semibold tracking-[-0.01em] text-foreground">
                    {item.type}
                  </h3>
                  <Badge variant="secondary" size="sm" radius="full">
                    {item.cadence}
                  </Badge>
                </div>
                <p className="m-0 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
              </div>
            </article>
          ))}

          <article className="flex items-start gap-4 rounded-3xl border border-f1red/30 bg-f1red/5 p-5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-f1red/10">
              <Flag className="size-5 text-f1red" aria-hidden="true" />
            </span>
            <div className="flex flex-1 flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="m-0 font-heading-big text-base font-semibold tracking-[-0.01em] text-foreground">
                  {nextRace ? `Up next: Race ${nextRace.round}` : "Season complete"}
                </h3>
                <Badge
                  variant={nextRace ? "destructive" : "secondary"}
                  size="sm"
                  radius="full"
                >
                  {nextRace ? "Next race" : "Off season"}
                </Badge>
              </div>
              <p className="m-0 text-sm leading-relaxed text-muted-foreground">
                {nextRace?.raceName ??
                  "All races complete — see you next season for more verdicts, standings and stories."}
              </p>
            </div>
          </article>
        </div>
      </Container>
    </main>
  );
}
