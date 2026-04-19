import { prisma } from "@/lib/prisma";
import { scrapeLeadsFromWeb, closeScraperBrowser } from "@/lib/scraper/playwright-scraper";
import { canStoreMoreLeads } from "@/lib/entitlements";
import { onLeadCreatedAutomations } from "@/lib/workflows/runner";

const MAX_PER_RUN = 25;

export async function processScrapeJob(scrapeJobId: string) {
  const job = await prisma.scrapeJob.findFirst({ where: { id: scrapeJobId } });
  if (!job) return { ok: false as const, error: "job_not_found" };

  await prisma.scrapeJob.update({
    where: { id: job.id },
    data: { status: "RUNNING", errorMessage: null },
  });

  try {
    const entitlement = await canStoreMoreLeads(job.userId, MAX_PER_RUN);
    if (!entitlement.ok) {
      await prisma.scrapeJob.update({
        where: { id: job.id },
        data: {
          status: "FAILED",
          errorMessage: `Lead limit reached for ${entitlement.plan} plan (${entitlement.current}/${entitlement.limit}).`,
          lastRunAt: new Date(),
        },
      });
      return { ok: false as const, error: "lead_limit" };
    }

    const { leads } = await scrapeLeadsFromWeb({
      keyword: job.keyword,
      location: job.location,
      maxResults: MAX_PER_RUN,
    });

    let inserted = 0;
    for (const l of leads) {
      const check = await canStoreMoreLeads(job.userId, 1);
      if (!check.ok) break;
      const created = await prisma.lead.create({
        data: {
          userId: job.userId,
          name: l.name,
          email: l.email,
          website: l.website,
          keyword: job.keyword,
          location: job.location,
          source: "SCRAPE",
        },
      });
      inserted += 1;
      await onLeadCreatedAutomations(job.userId, created.id);
    }

    await prisma.scrapeJob.update({
      where: { id: job.id },
      data: {
        status: "COMPLETED",
        lastRunAt: new Date(),
        nextRunAt: job.dailyCron
          ? new Date(Date.now() + 24 * 60 * 60 * 1000)
          : job.nextRunAt,
      },
    });

    return { ok: true as const, inserted };
  } catch (e) {
    const message = e instanceof Error ? e.message : "scrape_failed";
    await prisma.scrapeJob.update({
      where: { id: job.id },
      data: {
        status: "FAILED",
        errorMessage: message,
        lastRunAt: new Date(),
      },
    });
    return { ok: false as const, error: message };
  }
}

export async function shutdownScrapeInfra() {
  await closeScraperBrowser();
}
