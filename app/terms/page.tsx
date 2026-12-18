import Link from "next/link";
import { Container } from "@/components/f1kit";
import PageHeader from "@/components/PageHeader";
import { Frame, FramePanel } from "@/components/reui/frame";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Terms of Service", path: "/terms" });

const SECTIONS = [
  {
    title: "1. Acceptance of terms",
    body: "By using F1 Paddock SL you agree to these terms. This is a fan-made, non-commercial project and is not affiliated with Formula 1, the FIA, or any team.",
  },
  {
    title: "2. Content accuracy",
    body: "Standings, results, and live timing are sourced from third-party open APIs and may contain errors or be delayed. Nothing here is official.",
  },
  {
    title: "3. Intellectual property",
    body: "Team logos, driver imagery, and event names remain the property of their respective owners. Original site code and editorial text are provided for personal, non-commercial use.",
  },
  {
    title: "4. Limitation of liability",
    body: "We provide the site 'as is' without warranties. We are not liable for data inaccuracies, temporary outages, or anything derived from live timing feeds.",
  },
  {
    title: "5. External content",
    body: "Stories link to external publishers whose content is governed by their own terms. We do not endorse the accuracy of third-party articles.",
  },
  {
    title: "6. Changes",
    body: "These terms may be updated. Continued use after changes constitutes acceptance. Questions can be raised via the project repository.",
  },
];

export default function TermsPage() {
  return (
    <main className="relative w-full">
      <Container className="flex flex-col gap-8 pb-20 pt-10 md:pt-14">
        <PageHeader
          eyebrow="The fine print"
          title="Terms of"
          accent="Service"
          description="Last updated August 2026. The ground rules for using F1 Paddock SL."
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
              href="/privacy"
              className="font-medium text-f1red underline-offset-2 hover:underline"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </Container>
    </main>
  );
}
