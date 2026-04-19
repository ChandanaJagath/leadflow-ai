import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getScrapeQueue } from "@/lib/queue/queues";
import { canStoreMoreLeads } from "@/lib/entitlements";
import { processScrapeJob } from "@/lib/scrape/process-job";
import { rateLimit } from "@/lib/rate-limit";

const bodySchema = z.object({
  keyword: z.string().trim().min(2).max(120),
  location: z.string().trim().min(2).max(120),
  daily: z.boolean().optional(),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const rl = rateLimit(`scrape:${session.user.id}:${ip}`, 10, 60_000);
  if (!rl.ok) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const userId = session.user.id;
  const entitlement = await canStoreMoreLeads(userId, 1);
  if (!entitlement.ok) {
    return NextResponse.json(
      {
        error: "Lead limit reached",
        plan: entitlement.plan,
        limit: entitlement.limit,
        current: entitlement.current,
      },
      { status: 402 },
    );

  }

  const job = await prisma.scrapeJob.create({
    data: {
      userId,
      keyword: parsed.data.keyword,
      location: parsed.data.location,
      status: "PENDING",
      dailyCron: parsed.data.daily ?? false,
      nextRunAt: parsed.data.daily ? new Date(Date.now() + 24 * 60 * 60 * 1000) : null,
    },
  });

  const queue = getScrapeQueue();
  if (queue) {
    await queue.add("run", { jobId: job.id }, { attempts: 3, backoff: { type: "exponential", delay: 5000 } });
    return NextResponse.json({ jobId: job.id, mode: "queued" });
  }

  if (process.env.SCRAPE_INLINE === "true") {
    const result = await processScrapeJob(job.id);
    return NextResponse.json({ jobId: job.id, mode: "inline", result });
  }

  await prisma.scrapeJob.update({
    where: { id: job.id },
    data: {
      status: "FAILED",
      errorMessage:
        "No REDIS_URL configured for the queue. Set REDIS_URL + run `npm run worker`, or set SCRAPE_INLINE=true for local dev.",
    },
  });

  return NextResponse.json(
    {
      error: "Queue unavailable",
      hint: "Configure REDIS_URL and run the worker process, or enable SCRAPE_INLINE=true for development.",
    },
    { status: 503 },
  );
}
