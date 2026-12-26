import { Link } from "@tanstack/react-router";
import { Clock } from "lucide-react";
import { Image } from "@/components/ui/image";
import { categoryCover, formatDuration, PRICE_INR } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export default function VideoCard({ video, to, params, search, className }) {
  const cover = video.thumbnail_url || categoryCover(video.category);

  const card = (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/30 hover:shadow-[0_14px_34px_-22px_rgba(13,14,16,0.5)]",
        className
      )}
    >
      <div className="relative aspect-video w-full overflow-hidden bg-muted">
        <Image
          src={cover}
          alt=""
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <span className="absolute left-3 top-3 rounded bg-foreground/90 px-2 py-0.5 font-mono text-[11px] uppercase tracking-wide text-background">
          {video.category}
        </span>
        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded bg-foreground/90 px-2 py-0.5 font-mono text-[11px] text-background">
          <Clock className="h-3 w-3" />
          {formatDuration(video.duration_seconds)}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <h3 className="line-clamp-2 font-heading text-base font-semibold leading-snug tracking-tight text-foreground">
          {video.title}
        </h3>
        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{video.description}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <span className="font-mono text-[11px] uppercase tracking-wide text-muted-foreground">
            {video.level}
          </span>
          <span className="inline-flex items-center rounded bg-primary px-2.5 py-1 font-mono text-sm font-semibold text-primary-foreground">
            ₹{video.price ?? PRICE_INR}
          </span>
        </div>
      </div>
    </article>
  );

  if (!to) return card;

  return (
    <Link
      to={to}
      params={params}
      search={search}
      className="block h-full rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      {card}
    </Link>
  );
}