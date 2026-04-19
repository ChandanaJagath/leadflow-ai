import IORedis from "ioredis";

let shared: IORedis | null = null;

export function getRedis(): IORedis | null {
  const url = process.env.REDIS_URL;
  if (!url) return null;
  if (!shared) {
    shared = new IORedis(url, { maxRetriesPerRequest: null });
  }
  return shared;
}
