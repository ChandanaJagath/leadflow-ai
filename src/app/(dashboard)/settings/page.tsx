import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TopBar } from "@/components/layout/top-bar";
import { FREE_PLAN_LEAD_LIMIT } from "@/lib/constants";
import { SettingsClient } from "./settings-client";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const sub = await prisma.subscription.findUnique({ where: { userId: session.user.id } });
  const leadCount = await prisma.lead.count({ where: { userId: session.user.id } });

  return (
    <div>
      <TopBar title="Settings" subtitle="Scraping, billing, and environment readiness." />
      <SettingsClient
        plan={sub?.plan ?? "FREE"}
        leadCount={leadCount}
        leadLimit={sub?.plan === "PRO" ? null : FREE_PLAN_LEAD_LIMIT}
        stripeEnabled={Boolean(process.env.STRIPE_SECRET_KEY?.length && process.env.STRIPE_PRO_PRICE_ID?.length)}
      />
    </div>
  );
}
