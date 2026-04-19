import Stripe from "stripe";

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key, { typescript: true });
}

export function getProPriceId() {
  return process.env.STRIPE_PRO_PRICE_ID ?? "";
}
