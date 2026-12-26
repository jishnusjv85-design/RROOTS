import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { PRICE_INR } from "@/lib/catalog";
import { createStripeCheckoutSession } from "@/lib/stripe.server";

// Starts a ₹20 Stripe Checkout for one video. The price comes from the server
// constant; the buyer only chooses which video. Access is granted later by the
// signature-verified webhook, never from the browser return URL.
export const createCheckout = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ videoId: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const user = context.user;

    let video;
    try {
      video = await base44.entities.Video.get(data.videoId);
    } catch (e) {
      if (e?.status === 404) {
        throw Object.assign(new Error("This session no longer exists."), { status: 404 });
      }
      throw e;
    }

    const owned = await base44.entities.Purchase.filter(
      { user_id: user.id, video_id: video.id, status: "paid" },
      { limit: 1 }
    );
    if (owned?.items?.length) return { alreadyPurchased: true, url: null };

    const request = getRequest();
    const origin = request?.headers?.get("base44-api-url")?.trim();
    if (!origin) {
      console.error("createCheckout: missing Base44-Api-Url header");
      throw new Error("Checkout is unavailable right now. Please try again shortly.");
    }
    const base = origin.replace(/\/+$/, "");
    const videoPath = `/videos/${encodeURIComponent(video.id)}`;

    const session = await createStripeCheckoutSession({
      title: video.title,
      description: video.description,
      amountPaise: PRICE_INR * 100,
      currency: "inr",
      successUrl: `${base}${videoPath}?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${base}${videoPath}?checkout=cancelled`,
      customerEmail: user.email,
      metadata: {
        video_id: video.id,
        user_id: user.id,
        base44_app_id: import.meta.env.VITE_BASE44_APP_ID || "",
      },
    });

    // Persist the pending checkout before the buyer leaves for Stripe.
    await base44.asServiceRole.entities.Purchase.create({
      user_id: user.id,
      user_email: user.email || "",
      video_id: video.id,
      video_title: video.title,
      amount: PRICE_INR,
      currency: "INR",
      status: "pending",
      stripe_session_id: session.id,
    });

    return { alreadyPurchased: false, url: session.url };
  });