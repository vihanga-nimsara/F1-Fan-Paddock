import { Container } from "@/components/f1kit";
import PageHeader from "@/components/PageHeader";
import { Badge } from "@/components/reui/badge";
import {
  getSeasonRaceReviews,
  TEAM_COLORS,
  flagImage,
  type RaceReview,
} from "@/lib/f1";
import { Flag } from "lucide-react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Race Spotlight", path: "/reviews" });

export const dynamic = "force-dynamic";

function verdictLine(r: RaceReview): string {
  if (!r.winner || !r.winner.code) return "No result yet.";
  const w = r.winner;
  const team = w.constructorId.replace(/_/g, " ");
  const car = `${w.givenName} ${w.familyName} (${team})`;

  if (r.pole && r.pole.driverId === w.driverId) {
    return `${w.code} converted pole into the win — a lights-to-flag victory for ${car}.`;
  }

  const grid = w.grid;
  if (grid > 1) {
    return `${w.code} climbed from P${grid} to take the win for ${car}.`;
  }

  return `${w.code} took the flag for ${car}.`;
}

function marginText(r: RaceReview): string {
  if (!r.margin) return "—";
  const clean = r.margin.replace(/^\+/, "");
  return `${clean}s`;
}

export default async function ReviewsPage() {
  const reviews = await getSeasonRaceReviews("2026");

  return (
    <main className="relative w-full">
      <Container className="flex flex-col gap-8 pb-20 pt-10 md:pt-14">
        <PageHeader
          eyebrow="2026 Season"
          title="Race"
          accent="Spotlight"
          description="Winner, margin, pole and fastest lap for every completed Grand Prix this season."
        />

        {reviews.length === 0 ? (
          <div className="flex w-full flex-col items-center gap-3 rounded-3xl border border-dashed border-border p-16 text-center">
            <Flag className="size-10 text-muted-foreground" aria-hidden="true" />
            <p className="m-0 text-sm text-muted-foreground">
              No completed races yet this season. Check back after race day.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2">
            {reviews.map((race) => {
              const w = race.winner!;
              const teamColor = TEAM_COLORS[w.constructorId] ?? "#e10600";
              const flag = flagImage(race.country);
              return (
                <article
                  key={race.round}
                  className="group flex flex-col gap-4 rounded-3xl border border-border bg-card p-6 transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-foreground/20 hover:shadow-xl hover:shadow-foreground/5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className="flex size-12 shrink-0 items-center justify-center rounded-2xl text-sm font-semibold text-white"
                        style={{ backgroundColor: teamColor }}
                      >
                        R{race.round}
                      </span>
                      <div className="flex flex-col gap-1">
                        <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                          {flag && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={flag}
                              alt={race.country}
                              className="h-3.5 w-5 rounded-full object-cover"
                            />
                          )}
                          {race.date}
                        </span>
                        <h3 className="m-0 font-heading-big text-lg font-semibold leading-tight tracking-[-0.01em] text-foreground">
                          {race.raceName}
                        </h3>
                        <span className="text-xs text-muted-foreground">{race.circuitName}</span>
                      </div>
                    </div>
                  </div>

                  <p className="m-0 text-sm leading-relaxed text-muted-foreground">
                    {verdictLine(race)}
                  </p>

                  <div className="grid grid-cols-2 gap-3 rounded-2xl bg-muted/60 p-4 text-xs sm:grid-cols-4">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                        Winner
                      </span>
                      <span className="font-semibold text-foreground">{w.code}</span>
                      <span className="text-muted-foreground">
                        {w.givenName} {w.familyName}
                      </span>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                        Margin
                      </span>
                      <span className="font-semibold text-foreground">{marginText(race)}</span>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                        Pole
                      </span>
                      <span className="font-semibold text-foreground">{race.pole?.code ?? "—"}</span>
                      <span className="text-muted-foreground">{race.pole?.time ?? ""}</span>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                        Fastest lap
                      </span>
                      <span className="font-semibold text-foreground">
                        {race.fastestLap?.code ?? "—"}
                      </span>
                      <span className="text-muted-foreground">
                        {race.fastestLap?.fastestLapTime ?? ""}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" size="sm" radius="full">
                      {race.finishers}/{race.starters} finishers
                    </Badge>
                    <Badge variant="destructive-light" size="sm" radius="full">
                      {w.grid - w.position >= 0 ? `+${w.grid - w.position}` : w.grid - w.position}{" "}
                      positions gained
                    </Badge>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Container>
    </main>
  );
}
