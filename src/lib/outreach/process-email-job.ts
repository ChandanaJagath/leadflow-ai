import { prisma } from "@/lib/prisma";
import { sendEmailMessage } from "@/lib/email/sendgrid";
import { renderEmailBody, renderEmailSubject } from "@/lib/email/templates";

export async function processEmailSequenceJob(payload: {
  userId: string;
  leadId: string;
  campaignId: string;
  sequenceStepId: string;
}) {
  const [lead, step] = await Promise.all([
    prisma.lead.findFirst({ where: { id: payload.leadId, userId: payload.userId } }),
    prisma.campaignSequenceStep.findFirst({
      where: { id: payload.sequenceStepId, campaignId: payload.campaignId },
    }),
  ]);

  if (!lead?.email || !step) {
    return { ok: false as const, error: "missing_lead_or_step" };
  }

  const subject = renderEmailSubject(step.subject, lead);
  const text = renderEmailBody(step.body, lead);
  const { messageId } = await sendEmailMessage({ to: lead.email, subject, text });

  await prisma.emailLog.create({
    data: {
      userId: payload.userId,
      leadId: lead.id,
      campaignId: payload.campaignId,
      sequenceStepId: step.id,
      status: "SENT",
      subject,
      providerMessageId: messageId,
    },
  });

  return { ok: true as const };
}
