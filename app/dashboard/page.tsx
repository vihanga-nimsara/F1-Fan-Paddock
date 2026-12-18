import LiveDashboard from "@/components/LiveDashboard";
import { Container } from "@/components/f1kit";
import PageHeader from "@/components/PageHeader";
import { Badge } from "@/components/reui/badge";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Live Dashboard", path: "/dashboard" });

export default function DashboardPage() {
  return (
    <main className="relative w-full">
      <Container className="flex flex-col gap-8 pb-20 pt-10 md:pt-14">
        <PageHeader
          eyebrow="Race weekend"
          title="Live"
          accent="Dashboard"
          description="Real-time positions, gaps and lap data straight from the timing feed."
        >
          <Badge variant="success-light" size="lg" radius="full">
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-success" />
            </span>
            Live
          </Badge>
        </PageHeader>
        <LiveDashboard />
      </Container>
    </main>
  );
}
