import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma";
import { TopBar } from "@/components/layout/top-bar";
import { LeadsClient } from "./leads-client";

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ keyword?: string; from?: string; to?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const sp = await searchParams;

  const where: Prisma.LeadWhereInput = { userId: session.user.id };
  const kw = sp.keyword?.trim();
  if (kw) {
    where.OR = [
      { keyword: { contains: kw, mode: "insensitive" } },
      { name: { contains: kw, mode: "insensitive" } },
      { location: { contains: kw, mode: "insensitive" } },
    ];
  }
  const createdAt: Prisma.DateTimeFilter = {};
  if (sp.from) {
    const d = new Date(sp.from);
    if (!Number.isNaN(d.getTime())) createdAt.gte = d;
  }
  if (sp.to) {
    const d = new Date(sp.to);
    if (!Number.isNaN(d.getTime())) createdAt.lte = d;
  }
  if (Object.keys(createdAt).length) where.createdAt = createdAt;

  const [leads, campaigns] = await Promise.all([
    prisma.lead.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 500,
    }),
    prisma.campaign.findMany({
      where: { userId: session.user.id },
      select: { id: true, name: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div>
      <TopBar title="Leads" subtitle="Filter, select, and launch outreach campaigns." />
      <LeadsClient
        initialLeads={leads}
        campaigns={campaigns}
        initialFilters={{ keyword: sp.keyword ?? "", from: sp.from ?? "", to: sp.to ?? "" }}
      />
    </div>
  );
}
