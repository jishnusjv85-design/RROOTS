import { useQuery } from "@tanstack/react-query";
import { Loader2, Lock, RefreshCw, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { getPlaybackUrl, getPurchaseStatus } from "@/lib/server-fns";
import { Image } from "@/components/ui/image";
import { Button } from "@/components/ui/button";
import { categoryCover, formatDuration } from "@/lib/catalog";
import BuyButton from "@/components/BuyButton";
import CommandsBlock from "@/components/CommandsBlock";

const FRAME =
  "relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-foreground";

export default function VideoPlayer({ video, checkoutStatus }) {
  const { user, isLoadingAuth, navigateToLogin } = useAuth();
  const cover = video.thumbnail_url || categoryCover(video.category);

  const statusQuery = useQuery({
    queryKey: ["purchase-status", video.id, user?.id],
    queryFn: () => getPurchaseStatus({ data: { videoId: video.id } }),
    enabled: !!user,
    refetchInterval: (query) =>
      checkoutStatus === "success" && !query.state.data?.purchased ? 2500 : false,
  });

  const purchased = !!statusQuery.data?.purchased;

  const playbackQuery = useQuery({
    queryKey: ["playback", video.id, user?.id],
    queryFn: () => getPlaybackUrl({ data: { videoId: video.id } }),
    enabled: !!user && purchased,
    staleTime: 30 * 60 * 1000,
    retry: 1,
  });

  if (isLoadingAuth) {
    return <div className={`${FRAME} animate-pulse`} aria-label="Loading" />;
  }

  if (!user) {
    return (
      <div className={FRAME}>
        <Image src={cover} alt="" className="h-full w-full object-cover opacity-60" />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-foreground/55 p-6 text-center text-background">
          <Lock className="h-6 w-6 text-primary" />
          <p className="max-w-sm font-heading text-lg font-semibold leading-snug">
            Sign in to unlock this session for ₹{video.price}
          </p>
          <Button onClick={() => navigateToLogin()} className="font-mono text-xs font-semibold">
            Sign in to continue
          </Button>
        </div>
      </div>
    );
  }

  if (statusQuery.isLoading) {
    return (
      <div className={`${FRAME} flex items-center justify-center`}>
        <Loader2 className="h-6 w-6 animate-spin text-background" />
      </div>
    );
  }

  if (purchased) {
    if (playbackQuery.isLoading) {
      return (
        <div className={`${FRAME} flex flex-col items-center justify-center gap-3 text-background`}>
          <Loader2 className="h-6 w-6 animate-spin" />
          <span className="font-mono text-xs">Decrypting session…</span>
        </div>
      );
    }

    if (playbackQuery.isError) {
      return (
        <div className={`${FRAME} flex flex-col items-center justify-center gap-3 p-6 text-center text-background`}>
          <p className="max-w-sm text-sm">
            {playbackQuery.error?.message || "Could not load this video."}
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => playbackQuery.refetch()}
            className="font-mono text-xs"
          >
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            Try again
          </Button>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <div className={FRAME}>
          <video
            key={playbackQuery.data.url}
            controls
            playsInline
            preload="metadata"
            poster={cover}
            src={playbackQuery.data.url}
            className="h-full w-full bg-black object-contain"
          />
        </div>
        <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wide text-emerald-600">
          <ShieldCheck className="h-3.5 w-3.5" />
          Unlocked · in your library
        </p>
        {playbackQuery.data.commands ? <CommandsBlock commands={playbackQuery.data.commands} /> : null}
      </div>
    );
  }

  return (
    <div className={FRAME}>
      <Image src={cover} alt="" className="h-full w-full object-cover opacity-55" />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-gradient-to-t from-foreground/90 via-foreground/55 to-foreground/35 p-6 text-center text-background">
        <Lock className="h-6 w-6 text-primary" />
        <p className="max-w-sm font-heading text-lg font-semibold leading-snug">
          Unlock “{video.title}” for ₹{video.price}
        </p>
        <p className="font-mono text-[11px] text-background/80">
          {formatDuration(video.duration_seconds)} · one-time payment · watch anytime
        </p>
        <BuyButton videoId={video.id} price={video.price} />
        {checkoutStatus === "success" ? (
          <p className="inline-flex items-center gap-2 font-mono text-[11px] text-background/90">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Confirming your payment…
          </p>
        ) : null}
        {checkoutStatus === "cancelled" ? (
          <p className="font-mono text-[11px] text-background/80">
            Checkout cancelled — you can try again anytime.
          </p>
        ) : null}
      </div>
    </div>
  );
}