import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import VideoCard from "@/components/VideoCard";
import { getMyPurchases } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/my-videos")({
  head: () => ({ meta: [{ title: "My library — RootLab" }] }),
  component: MyVideosPage,
});

function MyVideosPage() {
  const { data: rows = [], isLoading, isError, refetch } = useQuery({
    queryKey: ["my-purchases"],
    queryFn: () => getMyPurchases(),
  });

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
        // library
      </p>
      <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-foreground">
        My library
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Every session you've unlocked. Watch as many times as you like.
      </p>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : isError ? (
        <div className="mt-10 rounded-lg border border-dashed border-border bg-card px-6 py-12 text-center">
          <p className="text-sm text-muted-foreground">Could not load your library.</p>
          <button
            onClick={() => refetch()}
            className="mt-3 rounded-md bg-foreground px-4 py-2 font-mono text-xs text-background"
          >
            Try again
          </button>
        </div>
      ) : rows.length === 0 ? (
        <div className="mt-10 rounded-lg border border-dashed border-border bg-card px-6 py-16 text-center">
          <p className="font-heading text-lg font-semibold text-foreground">Nothing unlocked yet.</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Buy any session for ₹20 and it will stay here for good.
          </p>
          <Link
            to="/videos"
            className="mt-6 inline-flex rounded-md bg-primary px-4 py-2 font-mono text-xs font-semibold text-primary-foreground"
          >
            Browse sessions
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((row) => (
            <VideoCard
              key={row.purchase_id}
              video={row.video}
              to="/videos/$videoId"
              params={{ videoId: row.video.id }}
            />
          ))}
        </div>
      )}
    </div>
  );
}