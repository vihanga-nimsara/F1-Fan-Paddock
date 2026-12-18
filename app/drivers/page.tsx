import Link from "next/link";
import { Container } from "@/components/f1kit";
import PageHeader from "@/components/PageHeader";
import { Badge } from "@/components/reui/badge";
import { getDriverStandings, getDriverHeadshots, TEAM_COLORS, isoFlagImage } from "@/lib/f1";
import { getDriverProfile } from "@/lib/drivers";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Drivers", path: "/drivers" });

export const dynamic = "force-dynamic";

export default async function DriversPage() {
  const drivers = await getDriverStandings();
  const headshots = await getDriverHeadshots(undefined, drivers);

  return (
    <main className="w-full">
      <Container className="flex flex-col gap-8 pb-20 pt-10 md:pt-14">
        <PageHeader
          eyebrow="The 2026 grid"
          title="Meet the"
          accent="drivers"
          description="Every driver on the 2026 grid — race history, season stats and the links to follow their story."
        />

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {drivers.map((d) => {
            const profile = getDriverProfile({
              ...d,
              headshot: headshots[d.number] ?? headshots[d.code] ?? undefined,
            });
            const color = TEAM_COLORS[d.team] ?? "#888888";
            const name = `${d.givenName} ${d.familyName}`;
            return (
              <Link
                key={d.driverId}
                href={`/drivers/${d.driverId}`}
                className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-card transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-foreground/20 hover:shadow-xl hover:shadow-foreground/5"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-muted">
                  {profile.headshot ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={profile.headshot}
                      alt={name}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2">
                      <span
                        className="flex size-16 items-center justify-center rounded-full text-xl font-semibold text-white"
                        style={{ background: color }}
                      >
                        {d.code}
                      </span>
                    </div>
                  )}
                  <span
                    className="absolute bottom-3 left-3 flex size-9 items-center justify-center rounded-full border-2 border-background text-sm font-bold text-white shadow"
                    style={{ background: color }}
                  >
                    {d.number}
                  </span>
                  <Badge
                    variant="invert"
                    size="lg"
                    radius="full"
                    className="absolute right-3 top-3 backdrop-blur"
                  >
                    P{d.position}
                  </Badge>
                </div>
                <div className="flex flex-col gap-1 p-4">
                  <span className="font-heading-big text-sm font-semibold leading-tight tracking-[-0.01em] transition-colors duration-200 group-hover:text-f1red">
                    {name}
                  </span>
                  <span className="flex items-center gap-1.5 truncate text-[11px] text-muted-foreground">
                    <span
                      className="size-2 shrink-0 rounded-full"
                      style={{ background: color }}
                    />
                    {isoFlagImage(profile.iso2) && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={isoFlagImage(profile.iso2)!}
                        alt={profile.nationality}
                        className="h-3 w-4 shrink-0 rounded-full object-cover"
                      />
                    )}
                    {d.team.replace(/_/g, " ")}
                  </span>
                  <span className="font-heading-big text-base font-semibold tabular-nums text-f1red">
                    {d.points}
                    <span className="text-[11px] font-medium text-muted-foreground"> pts</span>
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </Container>
    </main>
  );
}
