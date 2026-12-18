import Link from "next/link";
import { Container } from "@/components/f1kit";
import PageHeader from "@/components/PageHeader";
import { Frame, FramePanel } from "@/components/reui/frame";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Privacy Policy", path: "/privacy" });

const SECTIONS = [
  {
    title: "1. Information we collect",
    body: "F1 Paddock SL is a fan-made project. We do not require an account to browse. If you sign in, we may store your display name and preferences locally. We do not sell personal data.",
  },
  {
    title: "2. Cookies",
    body: "We store your cookie preference and theme choice locally on your device. Advertising and measurement are handled by third parties as described below.",
  },
  {
    title: "3. Advertising",
    body: "We use Google AdSense to display advertisements. Google and its partners use cookies or similar technologies to serve and measure ads, and may personalise them based on your prior visits to this or other websites. You can opt out of personalised advertising in Google's Ads Settings, and learn more in Google's Privacy & Terms page.",
  },
  {
    title: "4. Third-party data",
    body: "Standings, race results, and live timing data are provided by Jolpica-F1 and OpenF1, which are open, free public APIs. Driver headshots and team logos are served from media.formula1.com.",
  },
  {
    title: "5. External links",
    body: "Paddock stories link out to external publishers (ESPN, BBC Sport, Sky Sports). Their sites have their own privacy policies. Embedded YouTube videos are governed by Google's privacy policy.",
  },
  {
    title: "6. Data retention",
    body: "Anything stored locally on your device (cookie preferences, theme choice) can be cleared at any time through your browser settings. We do not operate our own analytics backend.",
  },
  {
    title: "7. Contact",
    body: "Questions about this policy can be raised by opening an issue on the project repository. This policy may be updated as the site evolves.",
  },
];

export default function PrivacyPage() {
  return (
    <main className="relative w-full">
      <Container className="flex flex-col gap-8 pb-20 pt-10 md:pt-14">
        <PageHeader
          eyebrow="The fine print"
          title="Privacy"
          accent="Policy"
          description="Last updated August 2026. How F1 Paddock SL handles your data."
        />

        <div className="flex w-full max-w-[900px] flex-col gap-4">
          {SECTIONS.map((s) => (
            <Frame key={s.title} className="[--frame-radius:var(--radius-2xl)]">
              <FramePanel className="flex flex-col gap-2">
                <h2 className="m-0 font-heading-big text-lg font-semibold tracking-[-0.01em] text-foreground">
                  {s.title}
                </h2>
                <p className="m-0 text-sm leading-relaxed text-muted-foreground">
                  {s.body}
                </p>
              </FramePanel>
            </Frame>
          ))}

          <p className="m-0 pt-2 text-sm leading-relaxed text-muted-foreground">
            See also our{" "}
            <Link
              href="/terms"
              className="font-medium text-f1red underline-offset-2 hover:underline"
            >
              Terms of Service
            </Link>
            .
          </p>
        </div>
      </Container>
    </main>
  );
}
