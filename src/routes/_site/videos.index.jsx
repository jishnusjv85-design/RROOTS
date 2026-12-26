import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Search, X } from "lucide-react";
import VideoCard from "@/components/VideoCard";
import { Input } from "@/components/ui/input";
import { listVideos } from "@/lib/server-fns";
import { CATEGORIES, CATEGORY_NAMES } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_site/videos/")({
  validateSearch: (search) => ({
    category:
      typeof search.category === "string" && CATEGORY_NAMES.includes(search.category)
        ? search.category
        : undefined,
    q: typeof search.q === "string" && search.q.trim() ? search.q.trim().slice(0, 120) : undefined,
  }),
  loaderDeps: ({ search }) => ({ category: search.category, q: search.q }),
  loader: ({ deps }) => listVideos({ data: { category: deps.category, q: deps.q } }),
  head: () => ({
    meta: [
      { title: "Sessions — RootLab" },
      {
        name: "description",
        content:
          "Browse Linux, AWS, Cloud and DevOps video sessions. ₹20 per video, 15 minutes max.",
      },
    ],
  }),
  component: VideosPage,
});

function VideosPage() {
  const videos = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/videos" });
  const [q, setQ] = useState(search.q ?? "");

  useEffect(() => {
    setQ(search.q ?? "");
  }, [search.q]);

  const tabs = [{ name: "All", value: undefined }, ...CATEGORIES.map((c) => ({ name: c.name, value: c.name }))];
  const hasFilters = !!(search.category || search.q);

  const submitSearch = (e) => {
    e.preventDefault();
    navigate({ search: (prev) => ({ ...prev, q: q.trim() || undefined }) });
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
        // catalog
      </p>
      <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">Sessions</h1>
          <p className="mt-2 max-w-lg text-sm text-muted-foreground">
            Linux, AWS, Cloud and DevOps — one focused lesson per video, 15 minutes max, ₹20 each.
          </p>
        </div>
        <form onSubmit={submitSearch} className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search sessions…"
            className="pl-9 font-mono text-sm"
            aria-label="Search sessions"
          />
        </form>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-2">
        {tabs.map((tab) => {
          const active = (search.category ?? undefined) === tab.value;
          return (
            <Link
              key={tab.name}
              to="/videos"
              search={(prev) => ({ ...prev, category: tab.value })}
              className={cn(
                "rounded-md border px-3 py-1.5 font-mono text-xs transition-colors",
                active
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-card text-muted-foreground hover:border-foreground/40 hover:text-foreground"
              )}
            >
              {tab.name}
            </Link>
          );
        })}
        {hasFilters ? (
          <Link
            to="/videos"
            search={{}}
            className="ml-1 inline-flex items-center gap-1 font-mono text-xs text-primary hover:underline"
          >
            <X className="h-3.5 w-3.5" />
            Clear
          </Link>
        ) : null}
      </div>

      {videos.length ? (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((video) => (
            <VideoCard
              key={video.id}
              video={video}
              to="/videos/$videoId"
              params={{ videoId: video.id }}
            />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-lg border border-dashed border-border bg-card px-6 py-16 text-center">
          <p className="font-heading text-lg font-semibold text-foreground">
            {hasFilters ? "No sessions match those filters." : "No sessions published yet."}
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {hasFilters
              ? "Try another category or clear the search."
              : "New Linux, AWS, Cloud and DevOps sessions will appear here as soon as they are uploaded."}
          </p>
        </div>
      )}
    </div>
  );
}