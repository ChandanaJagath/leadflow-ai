import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { sendCampaignToLeads } from "@/lib/outreach/send-campaign";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  campaignId: z.string().min(1),
  leadIds: z.array(z.string().min(1)).min(1).max(200),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const rl = rateLimit(`outreach:${session.user.id}:${ip}`, 20, 60_000);
  if (!rl.ok) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  try {
    const { results } = await sendCampaignToLeads({
      userId: session.user.id,
      campaignId: parsed.data.campaignId,
      leadIds: parsed.data.leadIds,
    });
    return NextResponse.json({ results });
  } catch (e) {
    const message = e instanceof Error ? e.message : "send_failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
