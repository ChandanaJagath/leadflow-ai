import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TopBar } from "@/components/layout/top-bar";
import { WorkflowsClient } from "./workflows-client";

export default async function WorkflowsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [workflows, campaigns] = await Promise.all([
    prisma.workflow.findMany({
      where: { userId: session.user.id },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.campaign.findMany({
      where: { userId: session.user.id },
      select: { id: true, name: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div>
      <TopBar
        title="Workflows"
        subtitle="JSON rule engine + form builder. Automations run on new leads when enabled."
      />
      <WorkflowsClient initialWorkflows={workflows} campaigns={campaigns} />
    </div>
  );
}
