import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TopBar } from "@/components/layout/top-bar";
import { CampaignsClient } from "./campaigns-client";

export default async function CampaignsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;

  const [campaigns, emailLogs] = await Promise.all([
    prisma.campaign.findMany({
      where: { userId },
      include: { steps: { orderBy: [{ dayOffset: "asc" }, { sortOrder: "asc" }] } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.emailLog.findMany({
      where: { userId },
      select: { status: true },
    }),
  ]);

  const emailsSent = emailLogs.length;
  const opened = emailLogs.filter((l) => l.status === "OPENED" || l.status === "REPLIED").length;
  const replied = emailLogs.filter((l) => l.status === "REPLIED").length;
  const openRate = emailsSent ? (opened / emailsSent) * 100 : 0;
  const replyRate = emailsSent ? (replied / emailsSent) * 100 : 0;

  return (
    <div>
      <TopBar title="Campaigns" subtitle="Sequences with Day 1 / Day 3 / Day 7 style follow-ups." />
      <CampaignsClient
        initialCampaigns={campaigns}
        outreachStats={{ emailsSent, openRate, replyRate }}
      />
    </div>
  );
}
