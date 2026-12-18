import { Container } from "@/components/f1kit";
import PageHeader from "@/components/PageHeader";
import { Badge } from "@/components/reui/badge";
import { getDriverStandings, TEAM_COLORS } from "@/lib/f1";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Seasons", path: "/seasons" });

export const dynamic = "force-dynamic";

export default async function SeasonsPage() {
  const years = ["2026", "2025", "2024", "2023", "2022", "2021", "2020"];
  const champions = await Promise.all(
    years.map(async (year) => {
      try {
        const standings = await getDriverStandings(year);
        const leader = standings[0];
        return {
          year,
          champion: leader?.familyName ?? "—",
          givenName: leader?.givenName,
          code: leader?.code,
          team: leader?.team,
          points: leader?.points,
          wins: leader?.wins,
        };
      } catch {
        return { year, champion: "—", givenName: "", code: "", team: "", points: 0, wins: 0 };
      }
    }),
  );

  return (
    <main className="relative w-full">
      <Container className="flex flex-col gap-8 pb-20 pt-10 md:pt-14">
        <PageHeader
          eyebrow="The archive"
          title="Season by"
          accent="Season"
          description="The champion and current leader for each season on record."
        />
        <div className="flex w-full flex-col gap-3">
          {champions.map((s) => {
            const isCurrent = s.year === "2026";
            const color = s.team ? TEAM_COLORS[s.team] : undefined;
            return (
              <div
                key={s.year}
                className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-border bg-card p-5 transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-lg hover:shadow-foreground/5"
              >
                <div className="flex items-center gap-3">
                  <span className="font-heading-big text-2xl font-semibold tabular-nums text-foreground">
                    {s.year}
                  </span>
                  <Badge
                    variant={isCurrent ? "destructive" : "outline"}
                    size="sm"
                    radius="full"
                  >
                    {isCurrent ? "Current" : "Final"}
                  </Badge>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-muted-foreground">
                    {isCurrent ? "Leader: " : "Champion: "}
                    <span className="font-semibold text-foreground">
                      {isCurrent && s.givenName
                        ? `${s.code ?? s.givenName} (${s.points} pts)`
                        : s.champion}
                    </span>
                  </span>
                  {color && (
                    <span
                      className="hidden size-2.5 rounded-full sm:block"
                      style={{ backgroundColor: color }}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </main>
  );
}
