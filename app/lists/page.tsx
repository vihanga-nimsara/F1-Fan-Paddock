import Link from "next/link";
import {
  Container,
  StandingsTable,
  type StandingRow,
} from "@/components/f1kit";
import PageHeader from "@/components/PageHeader";
import { Badge } from "@/components/reui/badge";
import { Frame, FramePanel } from "@/components/reui/frame";
import { getDriverStandings, TEAM_COLORS } from "@/lib/f1";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "My Lists", path: "/lists" });

export const dynamic = "force-dynamic";

export default async function ListsPage() {
  const drivers = await getDriverStandings();
  const savedDrivers = drivers.slice(0, 4);

  const rows: StandingRow[] = savedDrivers.map((d) => ({
    position: d.position,
    name: `${d.givenName} ${d.familyName}`,
    sub: d.team.replace(/_/g, " "),
    points: d.points,
    color: TEAM_COLORS[d.team],
    href: "/drivers",
  }));

  return (
    <main className="relative w-full">
      <Container className="flex flex-col gap-8 pb-20 pt-10 md:pt-14">
        <PageHeader
          eyebrow="Saved for later"
          title="My"
          accent="Lists"
          description="The drivers and stories you follow, collected in one place."
        />

        <Frame className="[--frame-radius:var(--radius-2xl)]">
          <FramePanel className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="m-0 font-heading-big text-lg font-semibold tracking-[-0.01em] text-foreground">
                Followed Drivers
              </h3>
              <Badge variant="secondary" size="lg" radius="full">
                Top 4
              </Badge>
            </div>
            <p className="m-0 text-sm leading-relaxed text-muted-foreground">
              The current championship leaders you can track here. Bookmarking and custom lists
              are on the way.
            </p>
            <div className="rounded-2xl border border-border bg-card">
              <StandingsTable rows={rows} />
            </div>
            <p className="m-0 text-sm text-muted-foreground">
              Want to follow other drivers?{" "}
              <Link
                href="/drivers"
                className="font-medium text-f1red underline-offset-2 hover:underline"
              >
                Browse all drivers
              </Link>
              .
            </p>
          </FramePanel>
        </Frame>

        <Frame className="[--frame-radius:var(--radius-2xl)]">
          <FramePanel className="flex flex-col gap-3">
            <h3 className="m-0 font-heading-big text-lg font-semibold tracking-[-0.01em] text-foreground">
              Saved Stories
            </h3>
            <p className="m-0 text-sm leading-relaxed text-muted-foreground">
              No saved stories yet. Open any article in{" "}
              <Link
                href="/stories"
                className="font-medium text-f1red underline-offset-2 hover:underline"
              >
                Paddock Stories
              </Link>{" "}
              once bookmarking ships.
            </p>
          </FramePanel>
        </Frame>
      </Container>
    </main>
  );
}
