import { getSeasonRaces } from "@/lib/f1";
import { Container } from "@/components/f1kit";
import PageHeader from "@/components/PageHeader";
import CalendarView from "@/components/CalendarView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Calendar", path: "/calendar" });

export const dynamic = "force-dynamic";

export default async function CalendarPage() {
  const races = await getSeasonRaces("current");

  return (
    <main className="relative w-full">
      <Container className="flex flex-col gap-8 pb-20 pt-10 md:pt-14">
        <PageHeader
          eyebrow="2026 Season"
          title="Race"
          accent="Calendar"
          description="Every round of the season with live countdowns to lights out."
        />
        <CalendarView races={races} />
      </Container>
    </main>
  );
}
