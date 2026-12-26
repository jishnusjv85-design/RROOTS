import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { PRICE_INR, MAX_DURATION_SECONDS, CATEGORY_NAMES } from "@/lib/catalog";

const categoryEnum = z.enum(["Linux", "AWS", "Cloud", "DevOps"]);
const levelEnum = z.enum(["Beginner", "Intermediate", "Advanced"]);

function toPublicVideo(v) {
  return {
    id: v.id,
    title: v.title,
    description: v.description || "",
    category: v.category,
    level: v.level || "Beginner",
    duration_seconds: v.duration_seconds,
    price: v.price ?? PRICE_INR,
    thumbnail_url: v.thumbnail_url || "",
    created_date: v.created_date,
  };
}

function requireAdmin(context) {
  if (context.user?.role !== "admin") {
    throw Object.assign(new Error("Admins only."), { status: 403 });
  }
}

// Public catalog — optional category filter and text search over title/description.
export const listVideos = createServerFn({ method: "GET" })
  .validator(
    z.object({
      category: z.string().optional(),
      q: z.string().max(120).optional(),
    })
  )
  .handler(async ({ data, context }) => {
    const query = {};
    if (data?.category && CATEGORY_NAMES.includes(data.category)) {
      query.category = data.category;
    }
    const q = data?.q?.trim();
    if (q) {
      const rx = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      query.$or = [
        { title: { $regex: rx, $options: "i" } },
        { description: { $regex: rx, $options: "i" } },
      ];
    }
    const page = await context
      .getBase44()
      .entities.Video.filter(query, { sort: "-created_date", limit: 60 });
    return (page?.items ?? []).map(toPublicVideo);
  });

export const getVideo = createServerFn({ method: "GET" })
  .validator(z.object({ videoId: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => {
    try {
      const video = await context.getBase44().entities.Video.get(data.videoId);
      return toPublicVideo(video);
    } catch (e) {
      if (e?.status === 404) return null;
      throw e;
    }
  });

// Admin: publish a session. The file was uploaded privately from the browser;
// only its private uri is stored here, never exposed by the public catalog.
export const createVideo = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      title: z.string().trim().min(3).max(140),
      description: z.string().trim().max(1200).optional().default(""),
      category: categoryEnum,
      level: levelEnum,
      duration_seconds: z.number().finite().min(1).max(MAX_DURATION_SECONDS),
      thumbnail_url: z.string().trim().max(600).optional().default(""),
      commands: z.string().max(4000).optional().default(""),
      file_uri: z.string().min(1).max(600),
      file_name: z.string().max(200).optional().default(""),
    })
  )
  .handler(async ({ data, context }) => {
    requireAdmin(context);
    const base44 = context.getBase44();
    const video = await base44.entities.Video.create({
      title: data.title,
      description: data.description,
      category: data.category,
      level: data.level,
      duration_seconds: Math.round(data.duration_seconds),
      price: PRICE_INR,
      thumbnail_url: data.thumbnail_url || "",
    });
    await base44.entities.VideoAsset.create({
      video_id: video.id,
      file_uri: data.file_uri,
      file_name: data.file_name || "",
      commands: data.commands || "",
    });
    return { id: video.id };
  });

export const updateVideo = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      id: z.string().min(1).max(80),
      title: z.string().trim().min(3).max(140),
      description: z.string().trim().max(1200).optional().default(""),
      category: categoryEnum,
      level: levelEnum,
    })
  )
  .handler(async ({ data, context }) => {
    requireAdmin(context);
    const { id, ...patch } = data;
    const updated = await context.getBase44().entities.Video.update(id, patch);
    return { id: updated.id };
  });

export const deleteVideo = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => {
    requireAdmin(context);
    const svc = context.getBase44().asServiceRole;
    await svc.entities.VideoAsset.deleteMany({ video_id: data.id });
    await svc.entities.Video.delete(data.id);
    return { ok: true };
  });

// Has the signed-in learner paid for this video? Admins can watch everything.
export const getPurchaseStatus = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ videoId: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => {
    if (context.user.role === "admin") return { purchased: true, isAdmin: true };
    const page = await context
      .getBase44()
      .entities.Purchase.filter(
        { user_id: context.user.id, video_id: data.videoId, status: "paid" },
        { limit: 1 }
      );
    return { purchased: (page?.items?.length ?? 0) > 0, isAdmin: false };
  });

// Paid playback: a short-lived signed URL for the privately stored file,
// only handed out after a confirmed purchase (or to admins).
export const getPlaybackUrl = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ videoId: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => {
    const svc = context.getBase44().asServiceRole;
    if (context.user.role !== "admin") {
      const page = await svc.entities.Purchase.filter(
        { user_id: context.user.id, video_id: data.videoId, status: "paid" },
        { limit: 1 }
      );
      if (!(page?.items?.length > 0)) {
        throw Object.assign(new Error("Buy this session to watch it."), { status: 403 });
      }
    }
    const assets = await svc.entities.VideoAsset.filter({ video_id: data.videoId }, { limit: 1 });
    const asset = assets?.items?.[0];
    if (!asset?.file_uri) {
      throw new Error("This session has no video file yet.");
    }
    const { signed_url } = await svc.integrations.Core.CreateFileSignedUrl({
      file_uri: asset.file_uri,
      expires_in: 3600,
    });
    return { url: signed_url, commands: asset.commands || "" };
  });

export const getMyPurchases = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base44 = context.getBase44();
    const page = await base44.entities.Purchase.filter(
      { user_id: context.user.id, status: "paid" },
      { sort: "-purchased_at", limit: 100 }
    );
    const purchases = page?.items ?? [];
    if (!purchases.length) return [];
    const ids = [...new Set(purchases.map((p) => p.video_id))];
    const videos = await Promise.all(
      ids.map((id) => base44.entities.Video.get(id).catch(() => null))
    );
    const byId = new Map(videos.filter(Boolean).map((v) => [v.id, toPublicVideo(v)]));
    return purchases
      .map((p) => ({
        purchase_id: p.id,
        purchased_at: p.purchased_at || p.created_date,
        video: byId.get(p.video_id),
      }))
      .filter((row) => row.video);
  });