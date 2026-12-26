import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Clock, Layers, Tag } from "lucide-react";
import VideoPlayer from "@/components/VideoPlayer";
import { getVideo } from "@/lib/server-fns";
import { formatDuration } from "@/lib/catalog";

export const Route = createFileRoute("/_site/videos/$videoId")({
  validateSearch: (search) => ({
    checkout:
      search.checkout === "success" || search.checkout === "cancelled" ? search.checkout : undefined,
  }),
  loader: async ({ params }) => {
    const video = await getVideo({ data: { videoId: params.videoId } });
    if (!video) throw notFound();
    return video;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.title} — RootLab` : "Session — RootLab" },
      {
        name: "description",
        content: loaderData?.description || "Linux, AWS, Cloud and DevOps session on RootLab.",
      },
    ],
  }),
  component: VideoPage,
});

function VideoPage() {
  const video = Route.useLoaderData();
  const search = Route.useSearch();

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
      <Link
        to="/videos"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All sessions
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div>
          <VideoPlayer video={video} checkoutStatus={search.checkout} />
        </div>

        <aside className="space-y-6">
          <div>
            <span className="inline-flex items-center rounded bg-foreground px-2 py-0.5 font-mono text-[11px] uppercase tracking-wide text-background">
              {video.category}
            </span>
            <h1 className="mt-3 font-heading text-2xl font-bold leading-tight tracking-tight text-foreground">
              {video.title}
            </h1>
            {video.description ? (
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{video.description}</p>
            ) : null}
          </div>

          <dl className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
            <div className="flex items-center justify-between px-4 py-3">
              <dt className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground">
                <Clock className="h-3.5 w-3.5" /> Runtime
              </dt>
              <dd className="font-mono text-sm text-foreground">{formatDuration(video.duration_seconds)}</dd>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <dt className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground">
                <Layers className="h-3.5 w-3.5" /> Level
              </dt>
              <dd className="font-mono text-sm text-foreground">{video.level}</dd>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <dt className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground">
                <Tag className="h-3.5 w-3.5" /> Price
              </dt>
              <dd className="font-mono text-sm font-semibold text-primary">₹{video.price} one-time</dd>
            </div>
          </dl>

          <p className="rounded-lg border border-dashed border-border bg-card p-4 font-mono text-[11px] leading-relaxed text-muted-foreground">
            # pay once, keep it. Unlocked sessions stay in your library and can be rewatched anytime.
          </p>
        </aside>
      </div>
    </div>
  );
}