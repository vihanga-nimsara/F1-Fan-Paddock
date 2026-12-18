import Link from "next/link";
import { Container } from "@/components/f1kit";
import PageHeader from "@/components/PageHeader";
import TeamAvatar from "@/components/TeamAvatar";
import { Badge } from "@/components/reui/badge";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Team", path: "/team" });

const ZAGAN_IMG = "https://github.com/vihanga-nimsara.png?size=200";
const HANSAKA_IMG = "/images/hansaka-nethmina.jpg";
const HIRUNA_IMG = "/images/hiruna-paththuwage.jpg";

type TeamMember = {
  name: string;
  role: string;
  image?: string;
  href: string;
  linkLabel: string;
  icon: "globe" | "facebook";
};

const TEAM: TeamMember[] = [
  {
    name: "Zagan",
    role: "Developer",
    image: ZAGAN_IMG,
    href: "https://zagan.space",
    linkLabel: "Zagan's website",
    icon: "globe",
  },
  {
    name: "Hansaka Nethmina",
    role: "Blogger & Facebook Admin",
    image: HANSAKA_IMG,
    href: "https://hansaka-sigma.vercel.app/",
    linkLabel: "Hansaka's website",
    icon: "globe",
  },
  {
    name: "Hiruna M. Paththuwage",
    role: "Admin",
    image: HIRUNA_IMG,
    href: "https://web.facebook.com/profile.php?id=61550067544824",
    linkLabel: "Hiruna on Facebook",
    icon: "facebook",
  },
];

function LinkIcon({ kind }: { kind: TeamMember["icon"] }) {
  if (kind === "facebook") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.2c-1.2 0-1.6.8-1.6 1.6V12h2.7l-.4 1.9h-2.3V22A10 10 0 0 0 22 12Z" />
      </svg>
    );
  }
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
      <path d="M2 12h20" />
    </svg>
  );
}

export default function TeamPage() {
  return (
    <main className="relative w-full">
      <Container className="flex flex-col gap-8 pb-20 pt-10 md:pt-14">
        <PageHeader
          eyebrow="The people"
          title="Who keeps it"
          accent="running"
          description="F1 Paddock SL is an independent, fan-run project — built by people who care a lot about clean stats and good race writing."
        />

        <div className="grid w-full max-w-[980px] gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {TEAM.map((m) => (
            <article
              key={m.name}
              className="group flex flex-col gap-4 rounded-3xl border border-border bg-card p-6 transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-f1red/30 hover:shadow-xl hover:shadow-foreground/5"
            >
              <span className="inline-flex w-fit rounded-full border-2 border-f1red/50 p-1 transition-colors duration-200 group-hover:border-f1red">
                <TeamAvatar src={m.image} name={m.name} className="ring-2 ring-card" />
              </span>
              <div className="flex flex-col gap-1.5">
                <h3 className="m-0 font-heading-big text-lg font-semibold tracking-[-0.01em] text-foreground">
                  {m.name}
                </h3>
                <Badge variant="destructive-light" size="sm" radius="full" className="w-fit">
                  {m.role}
                </Badge>
              </div>
              <div className="mt-auto flex items-center justify-between pt-2">
                <Link
                  href={m.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={m.linkLabel}
                  className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-muted/60 text-foreground transition-colors duration-200 hover:border-f1red/40 hover:bg-f1red hover:text-white"
                >
                  <LinkIcon kind={m.icon} />
                </Link>
              </div>
            </article>
          ))}
        </div>

        <p className="m-0 max-w-[820px] text-sm leading-relaxed text-muted-foreground">
          Want to get involved? Reach out on{" "}
          <Link
            href="https://zagan.space"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-f1red underline-offset-2 hover:underline"
          >
            zagan.space
          </Link>
          .
        </p>
      </Container>
    </main>
  );
}
