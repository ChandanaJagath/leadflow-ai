import "server-only";

import { PrismaClient } from "@/generated/prisma";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };

/**
 * Prefer POSTGRES_URL in .env so a Windows/system DATABASE_URL cannot override your project DB.
 * Falls back to DATABASE_URL (must match prisma/schema.prisma datasource).
 */
function getDatabaseUrl(): string {
  const url = process.env.POSTGRES_URL?.trim() || process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error(
      "Set DATABASE_URL or POSTGRES_URL in .env (see .env.example). Prisma schema uses DATABASE_URL for CLI.",
    );
  }
  if (url.startsWith("prisma+") || url.startsWith("prisma://")) {
    throw new Error(
      "DATABASE_URL / POSTGRES_URL must be a direct postgresql:// URL, not prisma+ / prisma:// (proxy).",
    );
  }
  if (!url.startsWith("postgres://") && !url.startsWith("postgresql://")) {
    throw new Error(`Invalid database URL prefix: "${url.slice(0, 32)}..."`);
  }
  return url;
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: {
      db: { url: getDatabaseUrl() },
    },
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
