import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Check, CreditCard, PlayCircle } from "lucide-react";
import Hero from "@/components/Hero";
import VideoCard from "@/components/VideoCard";
import { useAuth } from "@/lib/AuthContext";
import { listVideos } from "@/lib/server-fns";
import { CATEGORIES, MAX_DURATION_SECONDS, PRICE_INR } from "@/lib/catalog";

export const Route = createFileRoute("/_site/")({
  head: () => ({
    meta: [
      { title: "RootLab — Linux, AWS, Cloud & DevOps sessions for ₹20" },
      {
        name: "description",
        content:
          "Short, practical Linux, AWS, Cloud and DevOps video sessions — 15 minutes max, ₹20 per video, watch anytime.",
      },
    ],
  }),
  loader: () => listVideos({ data: {} }),
  component: HomePage,
});

const STEPS = [
  {
    icon: PlayCircle,
    title: "Pick a session",
    text: "Browse by directory — Linux, AWS, Cloud or DevOps. Every session is a single focused lesson.",
  },
  {
    icon: CreditCard,
    title: `Pay ₹${PRICE_INR}`,
    text: "One payment per video. No subscription, no expiry — the session stays in your library.",
  },
  {
    icon: Check,
    title: "Watch and apply",
    text: `Watch for as long as you like. Each video is capped at ${MAX_DURATION_SECONDS / 60} minutes so it fits your day.`,
  },
];

function HomePage() {
  const videos = Route.useLoaderData();
  const { user } = useAuth();
  const latest = videos.slice(0, 6);

  return (
    <>
      <Hero />

      {/* Directories */}
      <section className="border-b border-border bg-card">
        <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                // directories
              </p>
              <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight text-foreground">
                Four tracks. One command at a time.
              </h2>
            </div>
            <p className="max-w-sm text-sm text-muted-foreground">
              Start where your current project hurts. Each session stands alone.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((c) => (
              <Link
                key={c.name}
                to="/videos"
                search={{ category: c.name }}
                className="group flex flex-col gap-3 bg-card p-5 transition-colors hover:bg-background"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-cloud">{c.path}</span>
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
                </div>
                <h3 className="font-heading text-lg font-bold tracking-tight text-foreground">{c.name}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{c.blurb}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Sessions */}
      <section id="sessions" className="scroll-mt-16">
        <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                // catalog
              </p>
              <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Latest sessions
              </h2>
            </div>
            {videos.length ? (
              <Link
                to="/videos"
                className="inline-flex w-fit items-center gap-1.5 font-mono text-xs text-foreground underline-offset-4 hover:underline"
              >
                All sessions
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            ) : null}
          </div>

          {latest.length ? (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {latest.map((video) => (
                <VideoCard
                  key={video.id}
                  video={video}
                  to="/videos/$videoId"
                  params={{ videoId: video.id }}
                />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-lg border border-dashed border-border bg-card px-6 py-16 text-center">
              <p className="font-heading text-lg font-semibold text-foreground">
                No sessions published yet.
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                New Linux, AWS, Cloud and DevOps sessions will appear here as soon as they're
                uploaded.
              </p>
              {user?.role === "admin" ? (
                <Link
                  to="/admin"
                  className="mt-6 inline-flex rounded-md bg-primary px-4 py-2 font-mono text-xs font-semibold text-primary-foreground"
                >
                  Upload your first session
                </Link>
              ) : null}
            </div>
          )}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-16 border-t border-border bg-card">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
              // pricing
            </p>
            <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              One session.
              <br />
              <span className="text-primary">₹{PRICE_INR}.</span> No subscription.
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
              Pay only for the videos you want. Once a session is unlocked it stays in your library — rewatch it
              as many times as you need.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/videos"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 font-mono text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Browse sessions
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <span className="font-mono text-xs text-muted-foreground">
                max runtime {MAX_DURATION_SECONDS / 60}:00 per video
              </span>
            </div>
          </div>

          <ol className="grid gap-px overflow-hidden rounded-lg border border-border bg-border">
            {STEPS.map((step, i) => (
              <li key={step.title} className="flex items-start gap-4 bg-background p-5 sm:p-6">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-foreground text-background">
                  <step.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-mono text-[11px] text-muted-foreground">step {i + 1}</p>
                  <h3 className="mt-0.5 font-heading text-base font-bold tracking-tight text-foreground">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}