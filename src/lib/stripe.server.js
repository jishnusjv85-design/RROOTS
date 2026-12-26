import { secrets } from "base44:runtime";

const STRIPE_API = "https://api.stripe.com/v1";
const STRIPE_VERSION = "2025-10-29.clover";

function getStripeKey() {
  const key = secrets.get("STRIPE_SECRET_KEY");
  if (!key) throw new Error("Payments are not configured yet.");
  return key;
}

// Creates a hosted Stripe Checkout session for one video purchase.
// All amounts, currency and product details come from our server, never the caller.
export async function createStripeCheckoutSession({
  title,
  description,
  amountPaise,
  currency,
  successUrl,
  cancelUrl,
  customerEmail,
  metadata,
}) {
  const body = new URLSearchParams();
  body.set("mode", "payment");
  body.set("line_items[0][quantity]", "1");
  body.set("line_items[0][price_data][currency]", currency);
  body.set("line_items[0][price_data][unit_amount]", String(amountPaise));
  body.set("line_items[0][price_data][product_data][name]", title);
  if (description) {
    body.set("line_items[0][price_data][product_data][description]", description.slice(0, 300));
  }
  body.set("success_url", successUrl);
  body.set("cancel_url", cancelUrl);
  if (customerEmail) body.set("customer_email", customerEmail);
  for (const [key, value] of Object.entries(metadata || {})) {
    if (value !== undefined && value !== null && value !== "") {
      body.set(`metadata[${key}]`, String(value));
    }
  }

  const response = await fetch(`${STRIPE_API}/checkout/sessions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getStripeKey()}`,
      "Stripe-Version": STRIPE_VERSION,
      "Content-Type": "application/x-www-form-urlencoded",
      "Idempotency-Key": crypto.randomUUID(),
    },
    body,
  });

  const json = await response.json().catch(() => null);
  if (!response.ok) {
    console.error("Stripe checkout session failed", json?.error?.message);
    throw new Error("Could not start checkout. Please try again.");
  }
  return json;
}

function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// Verifies the `Stripe-Signature` header against the raw request body.
export async function verifyStripeSignature(payload, header, toleranceSeconds = 300) {
  const secret = secrets.get("STRIPE_WEBHOOK_SECRET");
  if (!secret || !header) return false;

  const parts = header.split(",").map((part) => part.trim().split("="));
  const timestamp = parts.find(([k]) => k === "t")?.[1];
  const signatures = parts.filter(([k]) => k === "v1").map(([, v]) => v);
  if (!timestamp || !signatures.length) return false;

  const age = Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp));
  if (!Number.isFinite(age) || age > toleranceSeconds) return false;

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${timestamp}.${payload}`));
  const expected = [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return signatures.some((sig) => timingSafeEqual(sig, expected));
}