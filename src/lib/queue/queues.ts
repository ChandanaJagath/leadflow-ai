import { Queue } from "bullmq";
import { getRedis } from "@/lib/queue/redis";

export const SCRAPE_QUEUE_NAME = "leadflow-scrape";
export const EMAIL_QUEUE_NAME = "leadflow-email";

export function getScrapeQueue() {
  const connection = getRedis();
  if (!connection) return null;
  return new Queue(SCRAPE_QUEUE_NAME, { connection });
}

export function getEmailQueue() {
  const connection = getRedis();
  if (!connection) return null;
  return new Queue(EMAIL_QUEUE_NAME, { connection });
}
