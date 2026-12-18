import Link from "next/link";
import Reveal from "@/components/Reveal";
import {
  getConstructorStandings,
  getTeamLogo,
  TEAM_COLORS,
  teamFlagImage,
} from "@/lib/f1";
import { Container } from "@/components/f1kit";
import PageHeader from "@/components/PageHeader";
import { Badge } from "@/components/reui/badge";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Constructors", path: "/constructors" });

export const dynamic = "force-dynamic";

export default async function ConstructorsPage() {
  const constructors = await getConstructorStandings();
  const leader = constructors[0]?.points ?? 1;

  return (
    <main className="relative w-full">
      <Container className="flex flex-col gap-8 pb-20 pt-10 md:pt-14">
        <PageHeader
          eyebrow="2026 Season"
          title="The"
          accent="Constructors"
          description="Every team on the grid, ranked by championship points."
        />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {constructors.map((c, i) => {
            const color = TEAM_COLORS[c.constructorId] ?? "#888888";
            const pct = Math.round((c.points / leader) * 100);
            return (
              <Reveal key={c.constructorId} delay={i * 0.04}>
                <Link
                  href="/constructors"
                  className="group flex flex-col gap-4 rounded-3xl border border-border bg-card p-5 transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-foreground/20 hover:shadow-xl hover:shadow-foreground/5"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="flex size-12 shrink-0 items-center justify-center rounded-2xl"
                      style={{ background: color }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={getTeamLogo(c.constructorId, 120)}
                        alt={c.name}
                        loading="lazy"
                        className="max-h-7 w-auto"
                      />
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="truncate font-heading-big text-base font-semibold text-foreground">
                        {c.name}
                      </span>
                      <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                        {teamFlagImage(c.constructorId) && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={teamFlagImage(c.constructorId)!}
                            alt=""
                            loading="lazy"
                            className="h-3 w-4 rounded-full object-cover"
                          />
                        )}
                        P{c.position} · {c.wins} {c.wins === 1 ? "win" : "wins"}
                      </span>
                    </div>
                    <Badge variant="destructive-light" size="xl" radius="full">
                      {c.points} pts
                    </Badge>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      style={{ width: `${pct}%`, background: color }}
                    />
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </main>
  );
}
