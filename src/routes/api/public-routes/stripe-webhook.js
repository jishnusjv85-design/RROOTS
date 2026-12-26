import { createFileRoute } from "@tanstack/react-router";
import { verifyStripeSignature } from "@/lib/stripe.server";
import { PRICE_INR } from "@/lib/catalog";

export const Route = createFileRoute("/api/public-routes/stripe-webhook")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const raw = await request.text();
        const signature = request.headers.get("stripe-signature");
        const valid = await verifyStripeSignature(raw, signature);
        if (!valid) return Response.json({ error: "Invalid signature" }, { status: 400 });

        let event;
        try {
          event = JSON.parse(raw);
        } catch {
          return Response.json({ error: "Invalid payload" }, { status: 400 });
        }

        try {
          const handled = await handleStripeEvent(event, context.getBase44().asServiceRole);
          return Response.json({ received: true, handled });
        } catch (e) {
          console.error("stripe webhook failed", e?.message);
          return Response.json({ error: "Webhook processing failed" }, { status: 500 });
        }
      },
    },
  },
});

// Grants access only for a confirmed, fully paid session whose amount and
// currency match the ₹20 catalog price. Idempotent on the Stripe session id.
async function handleStripeEvent(event, svc) {
  if (
    event.type !== "checkout.session.completed" &&
    event.type !== "checkout.session.async_payment_succeeded"
  ) {
    return false;
  }
  const session = event.data?.object;
  if (!session) return false;

  const metadata = session.metadata || {};
  // Base44 merchant self-test charges never create customer orders.
  if (metadata.base44_test_checkout === "true") return false;
  // checkout.session.completed can arrive before funds settle; wait for "paid".
  if (session.payment_status !== "paid") return false;

  const videoId = metadata.video_id;
  const userId = metadata.user_id;
  if (!videoId || !userId) return false;

  if (
    Number(session.amount_total) !== PRICE_INR * 100 ||
    String(session.currency || "").toLowerCase() !== "inr"
  ) {
    console.error("stripe webhook: amount mismatch", session.id, session.amount_total, session.currency);
    return false;
  }

  const existing = await svc.entities.Purchase.filter({ stripe_session_id: session.id }, { limit: 10 });
  const rows = existing?.items ?? [];
  if (rows.some((r) => r.status === "paid")) return true;

  const paidFields = {
    status: "paid",
    stripe_payment_intent_id: session.payment_intent || "",
    purchased_at: new Date().toISOString(),
  };

  if (rows.length) {
    await svc.entities.Purchase.update(rows[0].id, {
      ...paidFields,
      user_id: userId,
      video_id: videoId,
    });
  } else {
    const video = await svc.entities.Video.get(videoId).catch(() => null);
    await svc.entities.Purchase.create({
      user_id: userId,
      user_email: session.customer_details?.email || session.customer_email || "",
      video_id: videoId,
      video_title: video?.title || "",
      amount: PRICE_INR,
      currency: "INR",
      stripe_session_id: session.id,
      ...paidFields,
    });
  }
  return true;
}