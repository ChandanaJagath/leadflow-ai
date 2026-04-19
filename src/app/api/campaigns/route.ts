import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const createSchema = z.object({
  name: z.string().trim().min(2).max(120),
  steps: z
    .array(
      z.object({
        dayOffset: z.number().int().min(1).max(365),
        subject: z.string().min(1).max(200),
        body: z.string().min(1).max(20_000),
      }),
    )
    .min(1)
    .max(12),
});

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const campaigns = await prisma.campaign.findMany({
    where: { userId: session.user.id },
    include: { steps: { orderBy: [{ dayOffset: "asc" }, { sortOrder: "asc" }] } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ campaigns });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = createSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const steps = parsed.data.steps
    .slice()
    .sort((a, b) => a.dayOffset - b.dayOffset)
    .map((s, idx) => ({
      dayOffset: s.dayOffset,
      sortOrder: idx,
      subject: s.subject,
      body: s.body,
    }));

  const campaign = await prisma.campaign.create({
    data: {
      userId: session.user.id,
      name: parsed.data.name,
      steps: { create: steps },
    },
    include: { steps: true },
  });

  return NextResponse.json({ campaign });
}
