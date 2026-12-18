"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Menu, X } from "lucide-react";
import { MorphingNav, type NavSection } from "@/components/ui/MorphingNav";
import { F1Logo } from "@/components/f1kit";
import ThemeToggle from "@/components/ThemeToggle";
import NotificationsBell from "@/components/NotificationsBell";
import { cn } from "@/lib/utils";

type LinkDef = { label: string; description: string; href: string; icon: ReactNode };

const icon = (children: ReactNode) => children;

const SECTIONS: { label: string; columns?: 1 | 2; links: LinkDef[] }[] = [
  {
    label: "Stories",
    columns: 2,
    links: [
      {
        label: "Stories",
        description: "Race analysis and paddock tales",
        href: "/stories",
        icon: icon(
          <>
            <path d="M4 5h11v14H4z" />
            <path d="M15 8h3a2 2 0 0 1 2 2v9h-5" />
            <path d="M7 9h5M7 12.5h5M7 16h3" />
          </>,
        ),
      },
      {
        label: "News",
        description: "Latest Formula 1 headlines",
        href: "/news",
        icon: icon(<path d="M5 4.5h14v15H5zM8.5 8.5h7M8.5 12h7M8.5 15.5h4" />),
      },
      {
        label: "Videos",
        description: "Highlights and must-watch clips",
        href: "/video",
        icon: icon(
          <>
            <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
            <path d="m10 9.5 5 2.5-5 2.5z" />
          </>,
        ),
      },
      {
        label: "Race reviews",
        description: "Weekend recaps and verdicts",
        href: "/reviews",
        icon: icon(<path d="m12 4 2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4L4.2 9.7l5.4-.8z" />),
      },
    ],
  },
  {
    label: "Racing",
    links: [
      {
        label: "Standings",
        description: "Drivers and constructors points",
        href: "/standings",
        icon: icon(<path d="M7 20V9M12 20V4M17 20v-7M4 20h16" />),
      },
      {
        label: "Schedule",
        description: "Every race of the season",
        href: "/calendar",
        icon: icon(
          <>
            <rect x="3.5" y="5" width="17" height="15" rx="2" />
            <path d="M3.5 9.5h17M8 3v4M16 3v4" />
          </>,
        ),
      },
      {
        label: "Live timing",
        description: "Race weekend live dashboard",
        href: "/dashboard",
        icon: icon(
          <>
            <circle cx="12" cy="12" r="2" />
            <path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14" />
          </>,
        ),
      },
      {
        label: "Seasons",
        description: "Year-by-year championship archive",
        href: "/seasons",
        icon: icon(<path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5" />),
      },
    ],
  },
  {
    label: "Paddock",
    columns: 2,
    links: [
      {
        label: "Drivers",
        description: "Profiles, numbers and form",
        href: "/drivers",
        icon: icon(
          <>
            <circle cx="12" cy="8" r="3.5" />
            <path d="M5 20a7 7 0 0 1 14 0" />
          </>,
        ),
      },
      {
        label: "Constructors",
        description: "Teams, cars and liveries",
        href: "/constructors",
        icon: icon(
          <>
            <path d="M4.5 20V9l7.5-5 7.5 5v11" />
            <path d="M9 20v-6h6v6" />
          </>,
        ),
      },
      {
        label: "Team",
        description: "The people behind the paddock",
        href: "/team",
        icon: icon(
          <>
            <circle cx="9" cy="8.5" r="3" />
            <path d="M3.5 19.5a5.5 5.5 0 0 1 11 0M15.5 5.5a3 3 0 0 1 0 6M17.5 14.5a5.5 5.5 0 0 1 3 5" />
          </>,
        ),
      },
      {
        label: "FAQ",
        description: "Answers about the site and F1",
        href: "/faq",
        icon: icon(
          <>
            <circle cx="12" cy="12" r="8.5" />
            <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01" />
          </>,
        ),
      },
      {
        label: "About",
        description: "Who we are and why we built this",
        href: "/about",
        icon: icon(
          <>
            <circle cx="12" cy="12" r="8.5" />
            <path d="M12 11v5M12 8h.01" />
          </>,
        ),
      },
    ],
  },
];

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const sections: NavSection[] = SECTIONS.map((section) => ({
    label: section.label,
    columns: section.columns,
    links: section.links.map((link) => ({
      title: link.label,
      description: link.description,
      href: link.href,
      icon: link.icon,
      active: isActive(link.href),
    })),
  }));

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] w-full max-w-[1280px] items-center gap-4 px-4 md:px-6">
          <Link href="/" className="flex shrink-0 items-center gap-2 rounded-full px-1 py-1.5" aria-label="F1 Paddock SL home">
            <F1Logo className="h-7 w-auto" />
            <span className="font-heading-big text-base font-semibold tracking-tight max-[420px]:hidden">
              F1 Paddock SL
            </span>
          </Link>

          <div className="hidden min-w-0 flex-1 justify-center lg:flex">
            <MorphingNav sections={sections} label="Primary" />
          </div>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <NotificationsBell />
            <Link
              href="/#newsletter"
              className="group/sub inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-foreground pl-1.5 pr-4 text-[13px] font-semibold text-background transition-[transform,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-foreground/90 active:scale-[0.97]"
            >
              <span className="grid size-7 place-items-center rounded-full bg-background/15 transition-colors duration-200 group-hover/sub:bg-background/25">
                <Bell className="size-3.5" aria-hidden="true" />
              </span>
              <span className="max-[380px]:hidden">Subscribe</span>
            </Link>

            <div className="flex items-center gap-1.5 lg:hidden">
              <button
                type="button"
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((v) => !v)}
                className="grid size-10 place-items-center rounded-full text-foreground transition-colors hover:bg-muted active:scale-95"
              >
                {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
              </button>
            </div>
          </div>
        </div>

        {mobileOpen && (
          <div className="mx-4 mb-3 max-h-[calc(100dvh-84px)] overflow-y-auto rounded-3xl border border-border bg-background/95 px-4 pb-5 pt-2 shadow-xl shadow-black/10 backdrop-blur-xl lg:hidden">
            {sections.map((section) => (
              <div key={section.label} className="mb-4 flex flex-col gap-1">
                <span className="px-2 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  {section.label}
                </span>
                {section.links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium transition-colors",
                      link.active
                        ? "bg-muted text-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      {link.icon}
                    </svg>
                    {link.title}
                  </Link>
                ))}
              </div>
            ))}
          </div>
        )}
      </header>

      <main className="flex-1 pt-[68px]">{children}</main>

      <ThemeToggle className="fixed bottom-6 left-6 z-40" />
    </div>
  );
}
