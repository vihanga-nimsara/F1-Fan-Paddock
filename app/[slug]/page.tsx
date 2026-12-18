import { Container, MediaFallback } from "@/components/f1kit";
import PageHeader from "@/components/PageHeader";
import { Flag } from "lucide-react";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const title = slug.charAt(0).toUpperCase() + slug.slice(1);
  return pageMetadata({ title, path: `/${slug}` });
}

export default async function PlaceholderPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const title = slug.charAt(0).toUpperCase() + slug.slice(1);

  return (
    <main className="relative w-full">
      <Container className="flex flex-col gap-8 pb-20 pt-10 md:pt-14">
        <PageHeader
          eyebrow="Coming soon"
          title={title}
          description="This corner of the paddock is still being built. Check back soon for more."
        />
        <div className="flex max-w-[720px] flex-col items-center gap-5 rounded-3xl border border-border bg-card p-10 text-center">
          <div className="h-44 w-full max-w-md overflow-hidden rounded-2xl">
            <MediaFallback
              sublabel="F1 Paddock SL"
              label={
                <Flag
                  className="h-16 w-16 text-foreground/60"
                  strokeWidth={1.25}
                  aria-hidden="true"
                />
              }
            />
          </div>
          <p className="m-0 max-w-[50ch] text-sm leading-relaxed text-muted-foreground">
            This section is under construction. Check back soon for more from the
            paddock.
          </p>
        </div>
      </Container>
    </main>
  );
}
