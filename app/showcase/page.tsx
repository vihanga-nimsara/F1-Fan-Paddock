import { Container } from "@/components/f1kit";
import PageHeader from "@/components/PageHeader";
import { Badge } from "@/components/reui/badge";
import { pageMetadata } from "@/lib/seo";
import {
  BrickWall,
  CarFront,
  Gauge,
  Snowflake,
  Trophy,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export const metadata = pageMetadata({ title: "Showcase", path: "/showcase" });

const SHOWCASES: {
  icon: LucideIcon;
  title: string;
  tag: string;
  desc: string;
}[] = [
  {
    icon: CarFront,
    title: "Overtake of the Season",
    tag: "Editors' Choice",
    desc: "The boldest late-braking move of 2026, replayed frame by frame.",
  },
  {
    icon: Gauge,
    title: "Pit Stop Masters",
    tag: "Numbers",
    desc: "The fastest pit crews and sub-2-second stops ranked by timing data.",
  },
  {
    icon: Trophy,
    title: "Rookie Class of 2026",
    tag: "People",
    desc: "Meet the newest drivers on the grid and their standout moments.",
  },
  {
    icon: Snowflake,
    title: "Cooling Strategies",
    tag: "Tech",
    desc: "How teams manage temperatures at the hottest circuits of the year.",
  },
  {
    icon: BrickWall,
    title: "The Red Wall",
    tag: "Tifosi",
    desc: "A fan gallery from the paddock, captured by the community.",
  },
  {
    icon: Wrench,
    title: "Garage Diaries",
    tag: "Behind the Scenes",
    desc: "A week inside the garage leading up to the Dutch Grand Prix.",
  },
];

export default function ShowcasePage() {
  return (
    <main className="relative w-full">
      <Container className="flex flex-col gap-8 pb-20 pt-10 md:pt-14">
        <PageHeader
          eyebrow="Highlights"
          title="The"
          accent="Showcase"
          description="The moments, numbers and stories worth a second look from the 2026 season."
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SHOWCASES.map((s) => (
            <article
              key={s.title}
              className="group flex flex-col gap-3 rounded-3xl border border-border bg-card p-6 transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-foreground/20 hover:shadow-xl hover:shadow-foreground/5"
            >
              <span className="flex size-14 items-center justify-center rounded-2xl bg-f1red/10 text-f1red transition-colors duration-200 group-hover:bg-f1red group-hover:text-white">
                <s.icon className="size-7" aria-hidden="true" />
              </span>
              <Badge variant="secondary" size="sm" radius="full" className="w-fit">
                {s.tag}
              </Badge>
              <h3 className="m-0 font-heading-big text-lg font-semibold leading-snug tracking-[-0.01em] text-foreground">
                {s.title}
              </h3>
              <p className="m-0 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
            </article>
          ))}
        </div>
      </Container>
    </main>
  );
}
