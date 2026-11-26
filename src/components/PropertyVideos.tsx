import { Video } from "lucide-react";
import { optimizeVideo, videoPoster } from "@/lib/cloudinary";

/** Video walkthroughs. Renders nothing when the property has no videos. */
export function PropertyVideos({ videos, name }: { videos: string[]; name: string }) {
  if (!videos.length) return null;
  return (
    <section aria-labelledby="videos-title" className="mt-10">
      <h2 id="videos-title" className="flex items-center gap-2 text-xl font-bold text-navy-950">
        <Video className="h-5 w-5 text-navy-600" aria-hidden /> Video walkthrough
      </h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {videos.map((url, i) => (
          <video
            key={url}
            controls
            playsInline
            preload="none"
            poster={videoPoster(url)}
            className="aspect-video w-full rounded-2xl bg-black"
            aria-label={`${name} – video ${i + 1}`}
          >
            <source src={optimizeVideo(url)} type="video/mp4" />
            Your browser does not support video playback.{" "}
            <a href={url} className="underline">
              Download the video
            </a>
            .
          </video>
        ))}
      </div>
    </section>
  );
}
