import { NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { getStripe } from "@/lib/stripe";

export const dynamic = "force-dynamic";

function readUnixSeconds(obj: unknown, key: string): number | null {
  if (!obj || typeof obj !== "object") return null;
  const v = (obj as Record<string, unknown>)[key];
  return typeof v === "number" ? v : null;
}

export async function POST(req: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripe || !secret) {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 501 });
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  const payload = await req.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;
        const subId = session.subscription as string | null;
        if (userId && subId) {
          const sub = await stripe.subscriptions.retrieve(subId);
          const currentPeriodEndUnix = readUnixSeconds(sub, "current_period_end");
          await prisma.subscription.update({
            where: { userId },
            data: {
              stripeSubscriptionId: sub.id,
              stripePriceId: sub.items.data[0]?.price.id ?? null,
              plan: "PRO",
              status: "ACTIVE",
              currentPeriodEnd: currentPeriodEndUnix ? new Date(currentPeriodEndUnix * 1000) : null,
            },
          });
        }
        break;
      }
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        const customerId = sub.customer as string;
        const record = await prisma.subscription.findFirst({
          where: { stripeCustomerId: customerId },
        });
        if (!record) break;

        const active = sub.status === "active" || sub.status === "trialing";
        const cpe = readUnixSeconds(sub, "current_period_end");
        await prisma.subscription.update({
          where: { userId: record.userId },
          data: {
            stripeSubscriptionId: sub.id,
            stripePriceId: sub.items.data[0]?.price.id ?? null,
            plan: active ? "PRO" : "FREE",
            status:
              sub.status === "canceled"
                ? "CANCELED"
                : sub.status === "past_due"
                  ? "PAST_DUE"
                  : sub.status === "trialing"
                    ? "TRIALING"
                    : "ACTIVE",
            currentPeriodEnd: cpe ? new Date(cpe * 1000) : null,
          },
        });
        break;
      }
      default:
        break;
    }
  } catch {
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
