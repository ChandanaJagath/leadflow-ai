import "dotenv/config";
import { Worker } from "bullmq";
import IORedis from "ioredis";
import { EMAIL_QUEUE_NAME, SCRAPE_QUEUE_NAME } from "../src/lib/queue/queues";
import { processScrapeJob, shutdownScrapeInfra } from "../src/lib/scrape/process-job";
import { processEmailSequenceJob } from "../src/lib/outreach/process-email-job";
import { prisma } from "../src/lib/prisma";

const url = process.env.REDIS_URL;
if (!url) {
  console.error("REDIS_URL is required to run workers.");
  process.exit(1);
}

const connection = new IORedis(url, { maxRetriesPerRequest: null });

new Worker(
  SCRAPE_QUEUE_NAME,
  async (job) => {
    if (job.name === "run") {
      const jobId = job.data?.jobId as string | undefined;
      if (!jobId) throw new Error("Missing jobId");
      return processScrapeJob(jobId);
    }
    throw new Error(`Unknown scrape job: ${job.name}`);
  },
  { connection },
);

new Worker(
  EMAIL_QUEUE_NAME,
  async (job) => {
    if (job.name === "sequence-step") {
      return processEmailSequenceJob(job.data);
    }
    throw new Error(`Unknown email job: ${job.name}`);
  },
  { connection },
);

console.log(`[leadflow] workers listening (${SCRAPE_QUEUE_NAME}, ${EMAIL_QUEUE_NAME})`);

async function shutdown() {
  await shutdownScrapeInfra();
  await prisma.$disconnect();
  await connection.quit();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
