import { prisma } from "@/lib/prisma";
import { sendCampaignToLeads } from "@/lib/outreach/send-campaign";

type WorkflowDefinition = {
  version: number;
  triggers: { type: string }[];
  steps: WorkflowStep[];
};

type WorkflowStep =
  | { type: "send_email"; templateId: string; delayMinutes?: number; stepDayOffset?: number }
  | { type: "wait"; durationHours: number }
  | {
      type: "condition";
      if: { type: string };
      then: WorkflowStep[];
    };

function hasLeadCreatedTrigger(def: WorkflowDefinition) {
  return def.triggers.some((t) => t.type === "lead_created");
}

/**
 * Runs only immediate actions for `lead_created` workflows (no delayed branches here).
 */
export async function onLeadCreatedAutomations(userId: string, leadId: string) {
  const workflows = await prisma.workflow.findMany({
    where: { userId, enabled: true },
  });

  for (const wf of workflows) {
    const def = wf.definition as unknown as WorkflowDefinition;
    if (!def?.steps?.length || !hasLeadCreatedTrigger(def)) continue;

    for (const step of def.steps) {
      if (step.type !== "send_email") continue;
      if ((step.delayMinutes ?? 0) > 0) continue;
      await sendCampaignToLeads({
        userId,
        campaignId: step.templateId,
        leadIds: [leadId],
      }).catch(() => {
        // Workflows should not fail lead ingestion if email provider is misconfigured.
      });
      break;
    }
  }
}

export function validateWorkflowDefinition(def: unknown): def is WorkflowDefinition {
  if (!def || typeof def !== "object") return false;
  const d = def as WorkflowDefinition;
  return typeof d.version === "number" && Array.isArray(d.triggers) && Array.isArray(d.steps);
}
