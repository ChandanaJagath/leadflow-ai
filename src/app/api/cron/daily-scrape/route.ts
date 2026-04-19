import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getScrapeQueue } from "@/lib/queue/queues";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");
  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const queue = getScrapeQueue();
  if (!queue) {
    return NextResponse.json({ error: "Redis queue not configured" }, { status: 503 });
  }

  const jobs = await prisma.scrapeJob.findMany({
    where: { dailyCron: true, status: { not: "RUNNING" } },
    take: 50,
  });

  let enqueued = 0;
  for (const job of jobs) {
    await prisma.scrapeJob.update({
      where: { id: job.id },
      data: { status: "PENDING" },
    });
    await queue.add("run", { jobId: job.id }, { attempts: 3, backoff: { type: "exponential", delay: 5000 } });
    enqueued += 1;
  }

  return NextResponse.json({ enqueued });
}
