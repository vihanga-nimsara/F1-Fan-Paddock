import {
  getConstructorStandings,
  getDriverStandings,
  getDriverHeadshots,
  getTeamLogo,
  getTeamCar,
  TEAM_COLORS,
  type ConstructorStanding,
  type DriverStanding,
} from "@/lib/f1";
import { Container, type StandingRow } from "@/components/f1kit";
import PageHeader from "@/components/PageHeader";
import { Badge } from "@/components/reui/badge";
import StandingsTabs from "@/components/StandingsTabs";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Standings", path: "/standings" });

export const dynamic = "force-dynamic";

export default async function StandingsPage() {
  const drivers = await getDriverStandings();
  const [constructors, headshots] = await Promise.all([
    getConstructorStandings(),
    getDriverHeadshots(undefined, drivers).catch(
      () => ({}) as Record<string, string>,
    ),
  ]);

  const driverRows: StandingRow[] = drivers.map((d: DriverStanding) => ({
    position: d.position,
    name: `${d.givenName} ${d.familyName}`,
    sub: `${d.code} · ${d.team.replace(/_/g, " ")}`,
    points: d.points,
    wins: d.wins,
    color: TEAM_COLORS[d.team],
    logo: getTeamLogo(d.team, 80),
    avatar: headshots[d.code] ?? headshots[String(d.number)] ?? undefined,
    href: `/drivers/${d.driverId}`,
  }));

  const conRows: StandingRow[] = constructors.map((c: ConstructorStanding) => ({
    position: c.position,
    name: c.name,
    sub: "Constructor",
    points: c.points,
    wins: c.wins,
    color: TEAM_COLORS[c.constructorId],
    logo: getTeamLogo(c.constructorId, 80),
    car: getTeamCar(c.constructorId),
    href: "/constructors",
  }));

  return (
    <main className="relative w-full">
      <Container className="flex flex-col gap-8 pb-20 pt-10 md:pt-14">
        <PageHeader
          eyebrow="2026 Season"
          title="Championship"
          accent="Standings"
          description="Live drivers' and constructors' points, updated straight from official timing."
        >
          <Badge variant="success-light" size="lg" radius="full">
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-success" />
            </span>
            Live
          </Badge>
          <span className="text-sm text-muted-foreground">
            Championship points update after every session.
          </span>
        </PageHeader>

        <StandingsTabs driverRows={driverRows} conRows={conRows} />
      </Container>
    </main>
  );
}
