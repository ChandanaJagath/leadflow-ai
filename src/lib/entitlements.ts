import { prisma } from "@/lib/prisma";
import { FREE_PLAN_LEAD_LIMIT } from "@/lib/constants";

export async function getSubscription(userId: string) {
  return prisma.subscription.findUnique({ where: { userId } });
}

export async function canStoreMoreLeads(userId: string, incomingCount: number) {
  const sub = await getSubscription(userId);
  const plan = sub?.plan ?? "FREE";
  if (plan === "PRO") return { ok: true as const, plan };
  const count = await prisma.lead.count({ where: { userId } });
  const ok = count + incomingCount <= FREE_PLAN_LEAD_LIMIT;
  return {
    ok,
    plan,
    current: count,
    limit: FREE_PLAN_LEAD_LIMIT,
  };
}
