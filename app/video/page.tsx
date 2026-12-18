import { Container } from "@/components/f1kit";
import PageHeader from "@/components/PageHeader";
import YouTubePlayer from "@/components/YouTubePlayer";
import { getPlaylistVideos } from "@/lib/youtube";
import { Clapperboard } from "lucide-react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Video", path: "/video" });

const YT_PLAYLIST = "PLo5BbNWSTIgjjZUH3GlSU5Qo029JfgUTh";

export default async function VideoPage() {
  const videos = await getPlaylistVideos(YT_PLAYLIST, 6);

  return (
    <main className="relative w-full">
      <Container className="flex flex-col gap-8 pb-20 pt-10 md:pt-14">
        <PageHeader
          eyebrow="On the channel"
          title="Race"
          accent="Video"
          description="Highlights, breakdowns and paddock vlogs from F1 Paddock SL."
        />
        {videos.length === 0 ? (
          <div className="flex w-full flex-col items-center gap-3 rounded-3xl border border-dashed border-border p-16 text-center">
            <Clapperboard
              className="size-10 text-muted-foreground"
              aria-hidden="true"
            />
            <p className="m-0 text-sm text-muted-foreground">
              No videos available yet. Check back after race day.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {videos.map((v) => (
              <article
                key={v.id}
                className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-card transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-xl hover:shadow-foreground/5"
              >
                <YouTubePlayer videoId={v.id} className="bg-muted" />
                <div className="flex flex-col gap-1 px-5 pb-5 pt-4">
                  <h2 className="m-0 line-clamp-2 font-heading-big text-base font-semibold leading-snug tracking-[-0.01em] text-foreground transition-colors duration-200 group-hover:text-f1red">
                    {v.title}
                  </h2>
                </div>
              </article>
            ))}
          </div>
        )}
      </Container>
    </main>
  );
}
