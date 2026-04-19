"use server";

import { z } from "zod";
import { Prisma } from "@/generated/prisma";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";

const registerSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().email().max(320),
  password: z.string().min(8).max(128),
});

export type RegisterState = { error?: string; success?: boolean };

function mapRegisterError(err: unknown): string {
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2021" || err.message.includes("does not exist")) {
      return "Database tables are missing. From the project folder run: npx prisma db push (or npx prisma migrate deploy), then try again.";
    }
    if (err.code === "P2002") {
      return "An account with this email already exists.";
    }
    if (err.code === "P1001") {
      return "Cannot reach the database server. Check the host, port, firewall, and that Postgres is running.";
    }
    if (err.code === "P1000") {
      return "Database authentication failed. Check username and password in DATABASE_URL (remember: encode @ in passwords as %40).";
    }
    return `Database error (${err.code}). If this persists, run npx prisma db push and retry.`;
  }

  if (err instanceof Prisma.PrismaClientInitializationError) {
    const msg = err.message.toLowerCase();
    if (msg.includes("ssl") || msg.includes("certificate") || msg.includes("tls")) {
      return "SSL/TLS error talking to Postgres. For Supabase and most clouds, append &sslmode=require to DATABASE_URL.";
    }
    if (msg.includes("timeout") || msg.includes("timed out")) {
      return "Database connection timed out. Check network, VPN, and DATABASE_URL.";
    }
    return "Cannot open a database connection. Verify DATABASE_URL / POSTGRES_URL in .env and run npx prisma db push.";
  }

  if (err instanceof Prisma.PrismaClientRustPanicError || err instanceof Prisma.PrismaClientUnknownRequestError) {
    return "Database driver error. Confirm schema matches the DB (npx prisma db push) and connection string is correct.";
  }

  if (err instanceof Error) {
    const m = err.message.toLowerCase();
    if (m.includes("econnrefused") || m.includes("enotfound") || m.includes("getaddrinfo")) {
      return "Database host is unreachable. Check DATABASE_URL host name and your internet connection.";
    }
  }

  return "Registration failed. Check your database connection and try again.";
}

export async function registerAction(_: RegisterState, formData: FormData): Promise<RegisterState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: "Please check your name, email, and password (min 8 characters)." };
  }
  const email = parsed.data.email.trim().toLowerCase();

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return { error: "An account with this email already exists." };
    }
    const passwordHash = await hashPassword(parsed.data.password);
    await prisma.user.create({
      data: {
        email,
        name: parsed.data.name,
        passwordHash,
        subscription: { create: { plan: "FREE", status: "ACTIVE" } },
      },
    });
    return { success: true };
  } catch (err) {
    console.error("[registerAction]", err);
    return { error: mapRegisterError(err) };
  }
}
