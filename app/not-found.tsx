import { Container } from "@/components/f1kit";
import { Button } from "@/components/ui/button";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = pageMetadata({
  title: "Page Not Found",
  path: "/404",
  noIndex: true,
});

export default function NotFound() {
  return (
    <main className="relative w-full">
      <Container className="flex flex-col items-center gap-5 pb-24 pt-16 text-center md:pt-24">
        <h1 className="m-0 font-heading-big text-[clamp(96px,20vw,220px)] font-semibold leading-[0.82] tracking-[-0.03em] text-f1red">
          404
        </h1>
        <h2 className="m-0 max-w-[18ch] font-heading-big text-[clamp(26px,4vw,46px)] font-semibold leading-[1.02] tracking-[-0.02em] text-foreground">
          Page Not <span className="text-f1red">Found</span>
        </h2>
        <p className="m-0 max-w-[460px] text-base leading-relaxed text-muted-foreground">
          The page you were looking for didn&apos;t make it out of the pit lane.
          Check the URL or head back to the start.
        </p>
        <Button asChild size="lg" className="mt-2">
          <Link href="/">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to the grid
          </Link>
        </Button>
      </Container>
    </main>
  );
}
