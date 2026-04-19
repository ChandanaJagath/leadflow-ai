import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TopBar } from "@/components/layout/top-bar";
import { GlassCard } from "@/components/ui/glass-card";
import { AnalyticsCharts } from "@/components/dashboard/analytics-charts";
import { format, startOfDay } from "date-fns";
import { getLastNDaysKeys, countByDay } from "@/lib/analytics";
import { HeroStats } from "@/components/dashboard-enhanced/HeroStats";
import { ActivityFeed } from "@/components/dashboard-enhanced/ActivityFeed";
import { QuickActions } from "@/components/dashboard-enhanced/QuickActions";
import { CampaignCard } from "@/components/dashboard-enhanced/CampaignCard";
import type { CampaignSummary } from "@/components/dashboard-enhanced/CampaignCard";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;

  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const dayKeys = getLastNDaysKeys(14);
  const start = new Date(`${dayKeys[0]}T00:00:00.000Z`);
  const todayKey = dayKeys[dayKeys.length - 1]!;

  const [
    leadCount,
    repliedLeads,
    openedOrRepliedEmails,
    totalSentEmails,
    recentLeads,
    recentEmails,
    campaignRows,
  ] = await Promise.all([
    prisma.lead.count({ where: { userId } }),
    prisma.lead.count({ where: { userId, status: "REPLIED" } }),
    prisma.emailLog.count({
      where: { userId, OR: [{ status: "OPENED" }, { status: "REPLIED" }] },
    }),
    prisma.emailLog.count({ where: { userId } }),
    prisma.lead.findMany({
      where: { userId, createdAt: { gte: start } },
      select: { createdAt: true },
    }),
    prisma.emailLog.findMany({
      where: { userId, sentAt: { gte: start } },
      select: { sentAt: true },
    }),
    prisma.campaign.findMany({
      where: { userId },
      take: 4,
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        name: true,
        emailLogs: { select: { status: true } },
      },
    }),
  ]);

  const newLeadsToday = recentLeads.filter(
    (l) => format(startOfDay(l.createdAt), "yyyy-MM-dd") === todayKey,
  ).length;
  const emails24h = recentEmails.filter((e) => e.sentAt >= twentyFourHoursAgo).length;

  const leadsByDay = countByDay(
    recentLeads.map((l) => l.createdAt),
    dayKeys,
  );
  const emailsByDay = countByDay(
    recentEmails.map((e) => e.sentAt),
    dayKeys,
  );

  const series = dayKeys.map((date) => ({
    date: date.slice(5),
    leads: leadsByDay[date] ?? 0,
    emails: emailsByDay[date] ?? 0,
  }));

  const responseRate = totalSentEmails ? (openedOrRepliedEmails / totalSentEmails) * 100 : 0;
  const conversionRate = leadCount ? (repliedLeads / leadCount) * 100 : 0;

  const workspaceEmpty = leadCount === 0 && totalSentEmails === 0;

  const campaignSummaries: CampaignSummary[] = campaignRows.map((c) => {
    const logs = c.emailLogs;
    const emailsSent = logs.length;
    const opened = logs.filter((l) => l.status === "OPENED" || l.status === "REPLIED").length;
    const replied = logs.filter((l) => l.status === "REPLIED").length;
    return {
      id: c.id,
      name: c.name,
      emailsSent,
      openRate: emailsSent ? (opened / emailsSent) * 100 : 0,
      replyRate: emailsSent ? (replied / emailsSent) * 100 : 0,
    };
  });

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_12px_rgba(0,0,0,0.06)] transition-all duration-200 sm:p-6">
      <TopBar title="Dashboard" subtitle="Operational overview for your workspace." />

      <div className="mt-6 space-y-6">
        <HeroStats
          newLeadsToday={newLeadsToday}
          emails24h={emails24h}
          hotReplies={repliedLeads}
          conversionRate={conversionRate}
          useDemo={workspaceEmpty}
        />

        <QuickActions />

        <div className="mb-6 grid gap-4 md:grid-cols-4">
          <GlassCard padding="p-5">
            <div className="text-xs uppercase tracking-wide text-slate-500">Total leads</div>
            <div className="mt-2 text-3xl font-semibold text-slate-900">{leadCount}</div>
          </GlassCard>
          <GlassCard padding="p-5">
            <div className="text-xs uppercase tracking-wide text-slate-500">Emails sent</div>
            <div className="mt-2 text-3xl font-semibold text-slate-900">{totalSentEmails}</div>
          </GlassCard>
          <GlassCard padding="p-5">
            <div className="text-xs uppercase tracking-wide text-slate-500">Engaged sends</div>
            <div className="mt-2 text-3xl font-semibold text-slate-900">{openedOrRepliedEmails}</div>
          </GlassCard>
          <GlassCard padding="p-5">
            <div className="text-xs uppercase tracking-wide text-slate-500">Replied leads</div>
            <div className="mt-2 text-3xl font-semibold text-slate-900">{repliedLeads}</div>
          </GlassCard>
        </div>

        <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
          <div className="space-y-6 lg:col-span-2">
            <AnalyticsCharts
              series={series}
              kpis={{ responseRate, conversionRate }}
            />
            <CampaignCard campaigns={campaignSummaries.length ? campaignSummaries : undefined} />
          </div>
          <div className="lg:sticky lg:top-6">
            <ActivityFeed />
          </div>
        </div>
      </div>
    </div>
  );
}
