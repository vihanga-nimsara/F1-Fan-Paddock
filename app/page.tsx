import Link from "next/link";
import {
  getConstructorStandings,
  getDriverStandings,
  getDriverHeadshots,
  getNextRaces,
  getRecentRaces,
  TEAM_COLORS,
  getTeamLogo,
  getTeamCar,
  flagImage,
  type ConstructorStanding,
  type DriverStanding,
  type Race,
} from "@/lib/f1";
import {
  Container,
  SectionHeading,
  StandingsTable,
  Hero,
  type StandingRow,
} from "@/components/f1kit";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/reui/badge";
import { Frame, FramePanel } from "@/components/reui/frame";
import PostCard from "@/components/PostCard";
import NewsletterForm from "@/components/NewsletterForm";
import RaceCountdown from "@/components/RaceCountdown";
import MustWatchVideos from "@/components/MustWatchVideos";
import FeaturedStoryCarousel from "@/components/FeaturedStoryCarousel";
import FbChatWidget from "@/components/FbChatWidget";
import FavouriteDrivers from "@/components/FavouriteDrivers";
import ActivityRibbonRaw from "@/components/reactbits/ActivityRibbon";
const ActivityRibbon = ActivityRibbonRaw as unknown as React.ComponentType<Record<string, unknown>>;
import AdSlot from "@/components/AdSlot";
import { AD_SLOTS } from "@/lib/adsense";
import { getBlogPosts, timeAgo } from "@/lib/blog";
import { getTags } from "@/lib/tags";
import { getOwnPosts } from "@/lib/own-posts";
import { getAuthoredBlogs } from "@/lib/authored-blogs";
import { getPlaylistVideos, getChannelVideos } from "@/lib/youtube";
import { getFacebookPageStats } from "@/lib/facebook";
import { ArrowRight, Flag } from "lucide-react";

const YT_PLAYLIST = "PLo5BbNWSTIgjjZUH3GlSU5Qo029JfgUTh";
const YT_CHANNEL = "UCtbLA0YM6EpwUQhFUyPQU9Q";

export const dynamic = "force-dynamic";

function SectionHeader({
  title,
  eyebrow,
  description,
  action,
}: {
  title: string;
  eyebrow?: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <SectionHeading
      title={title}
      eyebrow={eyebrow}
      description={description}
      action={action}
      className="mb-7"
    />
  );
}

export default async function Home() {
  const [drivers, constructors, nextRaces, recentRaces, fbPosts, videos, channelVideos, fbStats] =
    await Promise.all([
      getDriverStandings().catch(() => []),
      getConstructorStandings().catch(() => []),
      getNextRaces(7).catch(() => []),
      getRecentRaces(4).catch(() => []),
      getBlogPosts(10, "Facebook").catch(() => []),
      getPlaylistVideos(YT_PLAYLIST, 6).catch(() => []),
      getChannelVideos(YT_CHANNEL, 3).catch(() => []),
      getFacebookPageStats().catch(() => null),
    ]);

  const headshots = await getDriverHeadshots(undefined, drivers).catch(
    () => ({}) as Record<string, string>,
  );

  const ownPosts = getOwnPosts();
  const authoredBlogs = await getAuthoredBlogs().catch(() => []);

  const paddockPosts = [...authoredBlogs, ...ownPosts].sort(
    (a, b) => +new Date(b.pubDate) - +new Date(a.pubDate),
  );

  const latestPosts = [
    ...paddockPosts.map((p) => ({
      id: p.id,
      href: `/stories/${p.id}`,
      image: p.image,
      tag: "Paddock",
      title: p.title,
      excerpt: p.excerpt,
      author: p.author.name,
      pubDate: p.pubDate,
    })),
    ...fbPosts.slice(0, 3).map((p) => ({
      id: null as string | null,
      href: p.link,
      image: p.image,
      tag: p.source,
      title: p.title,
      excerpt: p.description,
      author: p.author,
      pubDate: p.pubDate,
    })),
  ].slice(0, 6);

  const driverRows: StandingRow[] = drivers.slice(0, 10).map((d: DriverStanding) => ({
    position: d.position,
    name: `${d.givenName} ${d.familyName}`,
    sub: d.team.replace(/_/g, " "),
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
    color: TEAM_COLORS[c.constructorId],
    logo: getTeamLogo(c.constructorId, 80),
    car: getTeamCar(c.constructorId),
    href: "/constructors",
  }));

  const next = nextRaces[0];
  const nextDay = next
    ? new Date(next.dateISO).toLocaleDateString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : null;
  const nextTime = next?.time ? `${next.time.slice(0, 5)} UTC` : null;

  return (
    <main className="w-full">
      {/* ------------------------------ Hero banner ------------------------------ */}
      <Hero
        image="/images/ChatGPT_Image_Aug_16_2026_08_13_40_PM.png"
        title="F1 Paddock SL"
        excerpt="Race analysis, paddock stories and live Formula 1 stats — in Sinhala and English."
        primaryCta="Explore stories"
        primaryHref="/stories"
        secondaryCta="Live standings"
        secondaryHref="/standings"
      />

      {/* ------------------------------ Featured stories ------------------------------ */}
      <FeaturedStoryCarousel posts={ownPosts} />

      {/* ------------------------------ Main grid ------------------------------ */}
      <Container className="grid gap-12 py-16 md:py-24 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16">
        {/* Main column */}
        <div className="flex min-w-0 flex-col gap-24">
          {/* In-feed unit */}
          <AdSlot slot={AD_SLOTS.homepage} />

          {/* Latest posts */}
          <section>
            <SectionHeader
              title="Latest from the Paddock"
              eyebrow="Fresh off the grid"
              description="Race analysis, paddock tales and the 2026 season — in Sinhala and English."
              action={
                <Button asChild variant="outline" size="sm">
                  <Link href="/stories">
                    All stories
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </Button>
              }
            />
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {latestPosts.slice(0, 6).map((p) => {
                const t = getTags(p.title, p.excerpt);
                return (
                  <PostCard
                    key={p.id ?? p.href}
                    href={p.href}
                    image={p.image}
                    category={t.category}
                    tags={t.tags}
                    title={p.title}
                    excerpt={p.excerpt}
                    meta={
                      <>
                        <span className="font-medium text-foreground/80">
                          {p.author}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{timeAgo(p.pubDate)}</span>
                      </>
                    }
                  />
                );
              })}
            </div>
          </section>

          {/* Must watch */}
          {(videos.length > 0 || channelVideos.length > 0) && (
          <section>
            <SectionHeader
              title="Must Watch"
              eyebrow="From the channel"
              description="Race breakdowns and paddock vlogs on the F1 Paddock SL YouTube channel."
            />
            <MustWatchVideos
              groups={[
                {
                  label: "",
                  href: `https://www.youtube.com/playlist?list=${YT_PLAYLIST}`,
                  videos: videos.map((v) => ({ id: v.id, title: v.title })),
                },
                {
                  label: "",
                  href: `https://www.youtube.com/channel/${YT_CHANNEL}`,
                  videos: channelVideos.map((v) => ({
                    id: v.id,
                    title: v.title,
                  })),
                },
              ]}
            />
          </section>
          )}
        </div>

        {/* Sidebar */}
        <aside className="flex min-w-0 flex-col gap-7 lg:sticky lg:top-24 lg:self-start">
          <AdSlot slot={AD_SLOTS.sidebar} format="vertical" />

          {next && (
            <Frame className="[--frame-radius:var(--radius-2xl)]">
            <FramePanel className="overflow-hidden p-0">
              <div className="relative flex h-32 items-center justify-center bg-muted p-4">
                {next.circuitImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={next.circuitImage}
                    alt={`${next.circuitName} circuit`}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <Flag
                    className="h-10 w-10 text-muted-foreground"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                )}
                {(() => {
                  const flag = flagImage(next.country);
                  return flag ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={flag}
                      alt={next.country}
                      className="absolute right-2 bottom-2 h-5 w-8 rounded-2xl object-cover shadow"
                    />
                  ) : null;
                })()}
              </div>
              <div className="flex flex-col gap-2.5 p-6">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-f1red">
                  Next race · Round {next.round}
                </span>
                <h3 className="m-0 font-heading-big text-lg font-semibold tracking-[-0.01em]">{next.raceName}</h3>
                <p className="m-0 text-[13px] text-muted-foreground">
                  {next.circuitName} · {next.country}
                </p>
                {nextDay && (
                  <p className="m-0 text-[13px] font-semibold">
                    {nextDay}
                    {nextTime ? ` · ${nextTime}` : ""}
                  </p>
                )}
                <Button asChild variant="outline" size="sm" className="mt-1 w-full">
                  <Link href="/calendar">Full schedule</Link>
                </Button>
              </div>
            </FramePanel>
          </Frame>
          )}

          <div id="newsletter" className="scroll-mt-24">
          <Frame className="[--frame-radius:var(--radius-2xl)]">
            <FramePanel className="bg-f1red/5">
            <h3 className="m-0 font-heading-big text-lg font-semibold tracking-[-0.01em]">
              The Paddock newsletter
            </h3>
            <p className="mb-3 mt-1 text-[13px] leading-relaxed text-muted-foreground">
              Race-weekend verdicts, fresh stories and the fastest F1 data — in
              your inbox.
            </p>
            <NewsletterForm compact />
          </FramePanel>
          </Frame>
          </div>

          {fbStats &&
            (fbStats.followers_count != null || fbStats.fan_count != null) && (
              <Frame className="[--frame-radius:var(--radius-2xl)]">
              <FramePanel className="flex items-center justify-between gap-4">
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
                    </span>
                    Facebook followers
                  </span>
                  <span className="font-heading-big text-3xl font-semibold tracking-[-0.02em] text-foreground">
                    {new Intl.NumberFormat("en-US").format(
                      fbStats.followers_count ?? fbStats.fan_count ?? 0,
                    )}
                  </span>
                  <span className="text-[12px] text-muted-foreground">
                    Live from the paddock page
                  </span>
                </div>
                <Button
                  asChild
                  size="sm"
                  className="shrink-0 bg-[#1877F2] text-white hover:bg-[#1877F2]/90"
                >
                  <Link
                    href="https://web.facebook.com/f1paddockslr/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Follow
                  </Link>
                </Button>
              </FramePanel>
            </Frame>
            )}

          <Frame className="[--frame-radius:var(--radius-2xl)]">
            <FramePanel>
            <h3 className="mb-3 font-heading-big text-base font-semibold tracking-[-0.01em]">
              Championship <span className="text-muted-foreground">· Top 5</span>
            </h3>
            <StandingsTable rows={driverRows.slice(0, 5)} />
            <Button asChild variant="ghost" size="sm" className="mt-2 w-full">
              <Link href="/standings" className="gap-1.5">
                Full standings
                <ArrowRight className="size-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </Button>
          </FramePanel>
          </Frame>
        </aside>

              </Container>

      {/* ------------------------------ Explore row ------------------------------ */}
      <Container className="pb-16 pt-4 md:pb-24">
        <SectionHeader
          title="Explore the paddock"
          eyebrow="More from F1 Paddock SL"
          description="Compare the title race, pick who you back this season and jump to any part of the site."
        />
        <div className="grid items-start gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Frame className="[--frame-radius:var(--radius-2xl)] h-full">
            <FramePanel className="h-full">
          <h3 className="m-0 font-heading-big text-base font-semibold tracking-[-0.01em]">
          Title race <span className="text-muted-foreground">· top 5</span>
          </h3>
          <p className="mb-3 mt-1 text-[13px] leading-relaxed text-muted-foreground">
          Scrub the ribbon to compare points across the top five.
          </p>
          <ActivityRibbon
          data={driverRows.slice(0, 5).map((d) => ({
          label: d.name.split(" ").slice(-1)[0],
          value: Number(d.points) || 0,
          }))}
          label="Top 5 points"
          unit="pts"
          color="#e10600"
          width={280}
          height={104}
          showGrid={false}
          showRange={false}
          />
          </FramePanel>
          </Frame>
          
          <FavouriteDrivers
            drivers={driverRows.slice(0, 5).map((d) => ({
              id: d.href ?? d.name,
              name: d.name,
              role: d.sub,
              image: d.avatar,
              color: d.color,
            }))}
          />
          
          <Frame className="[--frame-radius:var(--radius-2xl)] h-full">
          <FramePanel className="h-full">
          <h3 className="mb-3 font-heading-big text-base font-semibold tracking-[-0.01em]">
          Browse the paddock
          </h3>
          <div className="flex flex-wrap gap-2">
          {[
          { label: "Stories", href: "/stories" },
          { label: "News", href: "/news" },
          { label: "Videos", href: "/video" },
          { label: "Standings", href: "/standings" },
          { label: "Drivers", href: "/drivers" },
          { label: "Race reviews", href: "/reviews" },
          { label: "Live timing", href: "/dashboard" },
          ].map((t) => (
          <Link
          key={t.href}
          href={t.href}
          className="rounded-full border border-border bg-card px-3 py-1.5 text-[12px] font-medium text-foreground/80 transition-colors duration-200 hover:border-f1red/50 hover:text-f1red"
          >
          {t.label}
          </Link>
          ))}
          </div>
          </FramePanel>
          </Frame>
        </div>
      </Container>

      {/* ------------------------------ Next race countdown ------------------------------ */}
      {next && (
        <Container className="pb-16">
          <RaceCountdown
            targetISO={next.dateISO}
            raceName={next.raceName}
            circuitName={next.circuitName}
            country={next.country}
            round={next.round}
            lat={next.lat}
            lng={next.lng}
            upcomingRaces={nextRaces.slice(1).map((r) => ({
              round: r.round,
              lat: r.lat,
              lng: r.lng,
              circuitName: r.circuitName,
              country: r.country,
              raceName: r.raceName,
              dateISO: r.dateISO,
            }))}
          />
        </Container>
      )}

      {/* ------------------------------ Championship tables ------------------------------ */}
      <section className="bg-muted/40 py-16 md:py-20">
        <Container className="grid items-start gap-8 md:grid-cols-2">
          <Frame className="[--frame-radius:var(--radius-2xl)]">
            <FramePanel>
              <SectionHeading title="Drivers' Championship" eyebrow="Top 10" />
              <div className="pt-3">
                <StandingsTable rows={driverRows} />
              </div>
            </FramePanel>
          </Frame>
          <Frame className="[--frame-radius:var(--radius-2xl)]">
            <FramePanel>
              <SectionHeading title="Constructors' Championship" eyebrow="Teams" />
              <div className="pt-3">
                <StandingsTable rows={conRows} />
              </div>
            </FramePanel>
          </Frame>
        </Container>
      </section>

      {/* ------------------------------ Upcoming races ------------------------------ */}
      <Container className="flex flex-col gap-7 pb-16 pt-16 md:pb-24 md:pt-24">
        <SectionHeader
          title="Upcoming Races"
          eyebrow="Next on the calendar"
          description="The next seven rounds of the 2026 season, in order."
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {nextRaces.map((r: Race) => {
            const date = new Date(r.dateISO).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
            });
            return (
              <Link
                key={r.round}
                href="/calendar"
                className="group hover-lift flex flex-col gap-2.5 rounded-2xl border border-border bg-card p-6 hover:shadow-lg hover:shadow-foreground/5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Round {r.round}
                  </span>
                  <span className="flex items-center text-lg leading-none">
                    {(() => {
                      const f = flagImage(r.country);
                      return f ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={f}
                          alt={r.country}
                          className="h-4 w-6 rounded-[2px] object-cover"
                        />
                      ) : (
                        <Flag
                          className="h-4 w-5 text-muted-foreground"
                          aria-hidden="true"
                        />
                      );
                    })()}
                  </span>
                </div>
                <h3 className="m-0 font-heading-big text-[15px] font-semibold leading-snug tracking-[-0.01em] group-hover:text-f1red">
                  {r.raceName}
                </h3>
                <p className="m-0 text-[12px] text-muted-foreground">{r.circuitName}</p>
                <p className="mt-auto text-[12px] font-semibold">{date}</p>
              </Link>
            );
          })}
        </div>
      </Container>

      {/* ------------------------------ Recent results ------------------------------ */}
      <Container className="flex flex-col gap-7 pb-16 md:pb-24">
        <SectionHeader
          title="Race Weekend"
          eyebrow="Just finished"
          description="The latest race weekends, with the full verdict in Race Spotlight."
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {recentRaces.map((r: Race) => {
            const photo = `/images/f1-${((r.round - 1) % 20) + 1}.jpg`;
            const flag = flagImage(r.country);
            return (
              <Link
                key={r.round}
                href="/reviews"
                className="group hover-lift flex flex-col overflow-hidden rounded-2xl border border-border bg-card hover:shadow-lg hover:shadow-foreground/5"
              >
                <div className="relative h-32 overflow-hidden bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo}
                    alt={r.raceName}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-black/5" />
                  {flag && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={flag}
                      alt={r.country}
                      className="absolute top-2 right-2 h-5 w-8 rounded-2xl object-cover shadow"
                    />
                  )}
                  {r.circuitImage && (
                    <span className="absolute bottom-2 left-2 rounded-full bg-white/85 p-1 shadow transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-90">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={r.circuitImage}
                        alt={`${r.circuitName} circuit`}
                        className="h-9 w-14 object-contain"
                      />
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-1.5 p-5">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Round {r.round}
                  </span>
                  <h3 className="m-0 font-heading-big text-[15px] font-semibold leading-snug tracking-[-0.01em] group-hover:text-f1red">
                    {r.raceName}
                  </h3>
                </div>
              </Link>
            );
          })}
        </div>
      </Container>

      {/* ------------------------------ CTA ------------------------------ */}
      <Container className="pb-20 md:pb-28">
        <div className="relative flex flex-col items-start gap-4 overflow-hidden rounded-2xl px-6 py-8 md:px-10 md:py-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/739965776_122121630080813207_1904130169033139439_n.jpg"
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-top"
          />
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/55 to-black/25" />
          <h2 className="relative z-10 m-0 max-w-[24ch] font-heading-big text-[clamp(24px,3.5vw,40px)] font-bold leading-[1.05] tracking-tight text-white">
            Find your people. Find your next race.
          </h2>
          <p className="relative z-10 m-0 max-w-[60ch] text-[14px] leading-relaxed text-white/80">
            Lap-by-lap verdicts, paddock stories and live 2026 data — all in one
            fan-built paddock.
          </p>
          <div className="relative z-10 mt-1 flex flex-wrap gap-3">
            <Button asChild className="bg-f1red text-white hover:bg-f1red-dark">
              <Link href="/standings">Explore standings</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="border-white/40 bg-white/10 text-white backdrop-blur hover:bg-white/20 hover:text-white"
            >
              <Link href="/stories">Read the blog</Link>
            </Button>
          </div>
        </div>
      </Container>
      <FbChatWidget />
    </main>
  );
}