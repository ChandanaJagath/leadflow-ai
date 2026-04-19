import { prisma } from "@/lib/prisma";
import { sendEmailMessage } from "@/lib/email/sendgrid";
import { renderEmailBody, renderEmailSubject } from "@/lib/email/templates";
import { getEmailQueue } from "@/lib/queue/queues";

export async function sendCampaignToLeads(opts: {
  userId: string;
  campaignId: string;
  leadIds: string[];
}) {
  const campaign = await prisma.campaign.findFirst({
    where: { id: opts.campaignId, userId: opts.userId },
    include: { steps: { orderBy: [{ dayOffset: "asc" }, { sortOrder: "asc" }] } },
  });
  if (!campaign) throw new Error("Campaign not found");
  if (!campaign.steps.length) throw new Error("Campaign has no sequence steps");

  const leads = await prisma.lead.findMany({
    where: { userId: opts.userId, id: { in: opts.leadIds } },
  });

  const first = campaign.steps[0]!;
  const results: { leadId: string; ok: boolean; error?: string }[] = [];

  for (const lead of leads) {
    if (!lead.email) {
      results.push({ leadId: lead.id, ok: false, error: "missing_email" });
      continue;
    }
    try {
      const subject = renderEmailSubject(first.subject, lead);
      const text = renderEmailBody(first.body, lead);
      const { messageId } = await sendEmailMessage({ to: lead.email, subject, text });
      await prisma.emailLog.create({
        data: {
          userId: opts.userId,
          leadId: lead.id,
          campaignId: campaign.id,
          sequenceStepId: first.id,
          status: "SENT",
          subject,
          providerMessageId: messageId,
        },
      });
      await prisma.lead.updateMany({
        where: { id: lead.id, userId: opts.userId, status: "NEW" },
        data: { status: "CONTACTED" },
      });

      const queue = getEmailQueue();
      if (queue) {
        let prevOffset = first.dayOffset;
        for (const step of campaign.steps.slice(1)) {
          const delayMs = Math.max(0, step.dayOffset - prevOffset) * 24 * 60 * 60 * 1000;
          prevOffset = step.dayOffset;
          await queue.add(
            "sequence-step",
            {
              kind: "sequence-step",
              userId: opts.userId,
              leadId: lead.id,
              campaignId: campaign.id,
              sequenceStepId: step.id,
            },
            { delay: delayMs },
          );
        }
      }

      results.push({ leadId: lead.id, ok: true });
    } catch (e) {
      results.push({
        leadId: lead.id,
        ok: false,
        error: e instanceof Error ? e.message : "error",
      });
    }
  }

  return { results };
}
