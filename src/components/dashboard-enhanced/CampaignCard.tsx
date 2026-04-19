import { cn } from "@/lib/utils";

export type CampaignSummary = {
  id: string;
  name: string;
  emailsSent: number;
  openRate: number;
  replyRate: number;
};

const DEMO_CAMPAIGNS: CampaignSummary[] = [
  {
    id: "demo-1",
    name: "Outbound — SaaS founders",
    emailsSent: 1840,
    openRate: 41.2,
    replyRate: 8.4,
  },
  {
    id: "demo-2",
    name: "Re-engagement wave",
    emailsSent: 620,
    openRate: 36.5,
    replyRate: 5.1,
  },
];

function clampPct(n: number) {
  if (Number.isNaN(n) || n < 0) return 0;
  if (n > 100) return 100;
  return n;
}

export type CampaignCardProps = {
  campaigns?: CampaignSummary[];
};

export function CampaignCard({ campaigns }: CampaignCardProps) {
  const list = campaigns?.length ? campaigns : DEMO_CAMPAIGNS;
  const showDemoBadge = !campaigns?.length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-sm font-medium text-slate-900">Campaign performance</div>
          <p className="text-xs text-slate-500">Delivery health at a glance</p>
        </div>
        {showDemoBadge ? (
          <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-500">
            Demo preview
          </span>
        ) : null}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {list.map((c) => {
          const openW = clampPct(c.openRate);
          const replyW = clampPct(c.replyRate);
          return (
            <div
              key={c.id}
              className={cn(
                "rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_12px_rgba(0,0,0,0.06)] transition-all duration-200",
                "hover:border-slate-300",
              )}
            >
              <div className="text-sm font-semibold text-slate-900">{c.name}</div>
              <div className="mt-3 grid grid-cols-3 gap-3 text-center">
                <div>
                  <div className="text-[10px] uppercase tracking-wide text-slate-500">Sent</div>
                  <div className="mt-1 text-lg font-semibold text-slate-900">{c.emailsSent}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wide text-slate-500">Open</div>
                  <div className="mt-1 text-lg font-semibold text-emerald-600">{c.openRate.toFixed(1)}%</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wide text-slate-500">Reply</div>
                  <div className="mt-1 text-lg font-semibold text-indigo-600">{c.replyRate.toFixed(1)}%</div>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div>
                  <div className="mb-1 flex justify-between text-[10px] text-slate-500">
                    <span>Open rate</span>
                    <span>{c.openRate.toFixed(1)}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600 transition-all duration-200"
                      style={{ width: `${openW}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-[10px] text-slate-500">
                    <span>Reply rate</span>
                    <span>{c.replyRate.toFixed(1)}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-200"
                      style={{ width: `${replyW}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
