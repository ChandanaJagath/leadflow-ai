import {
  PrismaClient,
  LeadStatus,
  LeadSource,
  EmailLogStatus,
  Plan,
  SubscriptionStatus,
} from "../src/generated/prisma";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

const keywords = [
  "real estate agents",
  "insurance brokers",
  "dental clinics",
  "auto repair shops",
  "marketing agencies",
];

const cities = ["New York", "Austin", "Chicago", "Seattle", "Miami"];

function pick<T>(arr: T[], i: number): T {
  return arr[i % arr.length]!;
}

async function main() {
  const email = "demo@leadflow.ai";
  const password = await hashPassword("DemoPass123!");

  const user = await prisma.user.upsert({
    where: { email },
    create: {
      email,
      name: "Demo Workspace",
      passwordHash: password,
    },
    update: { passwordHash: password, name: "Demo Workspace" },
  });

  await prisma.subscription.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      plan: Plan.PRO,
      status: SubscriptionStatus.ACTIVE,
    },
    update: { plan: Plan.PRO, status: SubscriptionStatus.ACTIVE },
  });

  await prisma.lead.deleteMany({ where: { userId: user.id } });
  await prisma.emailLog.deleteMany({ where: { userId: user.id } });
  await prisma.campaignSequenceStep.deleteMany({
    where: { campaign: { userId: user.id } },
  });
  await prisma.campaign.deleteMany({ where: { userId: user.id } });
  await prisma.workflow.deleteMany({ where: { userId: user.id } });
  await prisma.scrapeJob.deleteMany({ where: { userId: user.id } });

  const leads = await prisma.lead.createMany({
    data: Array.from({ length: 50 }).map((_, i) => {
      const dayOffset = Math.floor(i / 2) % 28;
      const createdAt = new Date();
      createdAt.setDate(createdAt.getDate() - dayOffset);
      const status: LeadStatus =
        i % 7 === 0 ? "REPLIED" : i % 5 === 0 ? "CONTACTED" : "NEW";
      return {
        userId: user.id,
        name: `Prospect ${i + 1} LLC`,
        email: `lead${i + 1}@example.com`,
        website: `https://example${(i % 9) + 1}.com`,
        keyword: pick(keywords, i),
        location: `${pick(cities, i)}, USA`,
        status,
        source: LeadSource.SCRAPE,
        createdAt,
      };
    }),
  });

  const cold = await prisma.campaign.create({
    data: {
      userId: user.id,
      name: "Cold outreach — insurance",
      steps: {
        create: [
          {
            dayOffset: 1,
            sortOrder: 0,
            subject: "Quick intro — {{company}}",
            body: "Hi {{name}},\n\nWe help insurance teams automate outbound. Worth a 15-min chat?\n\n— LeadFlow",
          },
          {
            dayOffset: 3,
            sortOrder: 1,
            subject: "Re: follow-up",
            body: "Circling back — did you get my last note? Happy to share a one-pager.\n\n— LeadFlow",
          },
          {
            dayOffset: 7,
            sortOrder: 2,
            subject: "Last note from me",
            body: "I'll pause here — if timing changes, reply anytime.\n\n— LeadFlow",
          },
        ],
      },
    },
    include: { steps: true },
  });

  const nurture = await prisma.campaign.create({
    data: {
      userId: user.id,
      name: "Nurture — real estate",
      steps: {
        create: [
          {
            dayOffset: 1,
            sortOrder: 0,
            subject: "Ideas for {{company}}",
            body: "Hi {{name}},\n\nSaw you focus on {{keyword}} in {{location}}. We have a playbook that fits.\n\n— LeadFlow",
          },
          {
            dayOffset: 3,
            sortOrder: 1,
            subject: "Case study",
            body: "Sharing a short case study relevant to your market.\n\n— LeadFlow",
          },
          {
            dayOffset: 7,
            sortOrder: 2,
            subject: "Still interested?",
            body: "If this is not a fit, no worries — reply STOP and we stop.\n\n— LeadFlow",
          },
        ],
      },
    },
    include: { steps: true },
  });

  const leadRows = await prisma.lead.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "asc" },
  });

  const coldSteps = cold.steps.sort((a, b) => a.sortOrder - b.sortOrder);
  const nurtureSteps = nurture.steps.sort((a, b) => a.sortOrder - b.sortOrder);

  const emailLogs: {
    userId: string;
    leadId: string;
    campaignId: string;
    sequenceStepId: string;
    status: EmailLogStatus;
    subject: string;
    sentAt: Date;
    openedAt: Date | null;
  }[] = [];

  for (let i = 0; i < 40; i++) {
    const lead = leadRows[i % leadRows.length]!;
    const campaign = i % 2 === 0 ? cold : nurture;
    const steps = i % 2 === 0 ? coldSteps : nurtureSteps;
    const step = steps[i % steps.length]!;
    const sentAt = new Date();
    sentAt.setDate(sentAt.getDate() - (i % 21));
    const opened = i % 3 !== 0;
    emailLogs.push({
      userId: user.id,
      leadId: lead.id,
      campaignId: campaign.id,
      sequenceStepId: step.id,
      status: i % 11 === 0 ? "REPLIED" : opened ? "OPENED" : "SENT",
      subject: step.subject.replace("{{company}}", lead.name).replace("{{name}}", "there"),
      sentAt,
      openedAt: opened ? new Date(sentAt.getTime() + 60 * 60 * 1000) : null,
    });
  }

  await prisma.emailLog.createMany({ data: emailLogs });

  await prisma.workflow.create({
    data: {
      userId: user.id,
      name: "New lead → email → wait → follow-up",
      description: "Default automation for inbound scraped leads.",
      enabled: true,
      definition: {
        version: 1,
        triggers: [{ type: "lead_created" }],
        steps: [
          { type: "send_email", templateId: cold.id, delayMinutes: 0 },
          { type: "wait", durationHours: 48 },
          {
            type: "condition",
            if: { type: "no_reply_within", hours: 48 },
            then: [{ type: "send_email", templateId: cold.id, stepDayOffset: 3 }],
          },
        ],
      },
    },
  });

  await prisma.scrapeJob.create({
    data: {
      userId: user.id,
      keyword: "real estate agents",
      location: "USA",
      status: "COMPLETED",
      dailyCron: true,
      lastRunAt: new Date(),
      nextRunAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  });

  console.log("Seed complete:", {
    user: user.email,
    leads: leads.count,
    campaigns: 2,
    emailLogs: emailLogs.length,
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
