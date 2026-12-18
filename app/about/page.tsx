import Link from "next/link";
import { Container } from "@/components/f1kit";
import PageHeader from "@/components/PageHeader";
import { Frame, FramePanel } from "@/components/reui/frame";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "About", path: "/about" });

const SECTIONS = [
  {
    title: "The website",
    body: "F1 Paddock SL is an independent Formula 1 fan site. It brings race analysis, paddock stories, live standings, and video together in one place — a single home for fans who want to follow the season without jumping between a dozen tabs. Everything is built to feel fast, clean, and unmistakably F1.",
  },
  {
    title: "The team",
    body: "F1 Paddock SL is designed, built, and maintained by an independent team of Formula 1 fans. Zagan is the developer behind the site — from the data pipelines that pull standings and timing to the frontend you're browsing. Hansaka Nethmina runs our Facebook page and brings the F1 knowledge, with the race-weekend context and paddock reads fans want to talk about. Hiruna M. Paththuwage handles the admin side, keeping the day-to-day running smoothly. It's a passion-driven, fan-run effort with no corporate backing.",
  },
  {
    title: "Data & sources",
    body: "Standings, results, and live timing come from open public APIs (Jolpica-F1 and OpenF1). News is aggregated from a range of publishers via NewsAPI, community posts are pulled from our Facebook page, and the Must Watch videos are drawn from our YouTube playlist. Driver headshots and team logos are served from media.formula1.com.",
  },
  {
    title: "Unofficial & independent",
    body: "This is an unofficial fan project. It is not affiliated with, endorsed by, or connected to Formula 1, the FIA, or any team. All trademarks, logos, and race imagery belong to their respective owners. If you'd like to get in touch, reach out through our Facebook page.",
  },
];

export default function AboutPage() {
  return (
    <main className="relative w-full">
      <Container className="flex flex-col gap-8 pb-20 pt-10 md:pt-14">
        <PageHeader
          eyebrow="Who we are"
          title="About F1"
          accent="Paddock SL"
          description="Who builds F1 Paddock SL, what it is, and where the data comes from."
        />

        <div className="grid max-w-[980px] gap-5 md:grid-cols-2">
          {SECTIONS.map((s, i) => (
            <Frame
              key={s.title}
              className={
                i === 1
                  ? "[--frame-radius:var(--radius-2xl)] md:col-span-2"
                  : "[--frame-radius:var(--radius-2xl)]"
              }
            >
              <FramePanel className="h-full">
                <h2 className="m-0 font-heading-big text-lg font-semibold tracking-[-0.01em] text-foreground">
                  {s.title}
                </h2>
                <p className="m-0 text-sm leading-relaxed text-muted-foreground">
                  {s.body}
                </p>
              </FramePanel>
            </Frame>
          ))}
        </div>

        <p className="m-0 max-w-[820px] text-sm leading-relaxed text-muted-foreground">
          Curious who keeps the site running? Meet the{" "}
          <Link href="/team" className="font-medium text-f1red underline-offset-2 hover:underline">
            team behind F1 Paddock SL
          </Link>
          . Follow along on{" "}
          <Link
            href="https://web.facebook.com/f1paddockslr/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-f1red underline-offset-2 hover:underline"
          >
            Facebook
          </Link>{" "}
          or browse the latest{" "}
          <Link href="/stories" className="font-medium text-f1red underline-offset-2 hover:underline">
            paddock stories
          </Link>
          .
        </p>
      </Container>
    </main>
  );
}
