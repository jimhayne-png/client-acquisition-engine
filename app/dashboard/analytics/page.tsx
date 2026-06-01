import type { ReactNode } from "react";
import {
  Activity,
  Clock,
  Star,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import { supabaseAdmin } from "@/lib/supabase/server";
import { OFFER_LABELS } from "@/lib/promotions/offer-options";

export const dynamic = "force-dynamic";

type LeadRow = {
  id: string;
  customer_name: string | null;
  source: string | null;
  offer_key: string | null;
  campaign_slug: string | null;
  status: string | null;
  created_at: string;
};

type BreakdownItem = {
  label: string;
  count: number;
  percentage: number;
};

const KNOWN_SOURCES = [
  "Holiday Offer",
  "Evergreen Offer",
  "Early Bird Offer",
  "Appreciation Offer",
  "Website Widget",
];

async function fetchLeads(): Promise<LeadRow[]> {
  const { data, error } = await supabaseAdmin
    .from("ncae_leads")
    .select(
      "id, customer_name, source, offer_key, campaign_slug, status, created_at",
    )
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[Analytics] fetch error:", error.message);
    return [];
  }

  return (data ?? []) as LeadRow[];
}

function groupBy(
  leads: LeadRow[],
  keyFn: (l: LeadRow) => string,
  total: number,
): BreakdownItem[] {
  const map = new Map<string, number>();
  for (const l of leads) {
    const k = keyFn(l);
    map.set(k, (map.get(k) ?? 0) + 1);
  }
  return Array.from(map.entries())
    .map(([label, count]) => ({
      label,
      count,
      percentage: total > 0 ? Math.round((count / total) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function sourceBadgeClass(source: string | null): string {
  switch (source) {
    case "Holiday Offer":
      return "bg-[#D4AF37]/15 text-[#FACC15] border-[#D4AF37]/30";
    case "Evergreen Offer":
      return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
    case "Appreciation Offer":
      return "bg-violet-500/15 text-violet-400 border-violet-500/30";
    case "Early Bird Offer":
      return "bg-sky-500/15 text-sky-400 border-sky-500/30";
    default:
      return "bg-zinc-500/15 text-zinc-400 border-zinc-500/30";
  }
}

function sourceBarClass(source: string): string {
  switch (source) {
    case "Holiday Offer":      return "bg-[#D4AF37]/70";
    case "Evergreen Offer":    return "bg-emerald-400/70";
    case "Early Bird Offer":   return "bg-sky-400/70";
    case "Appreciation Offer": return "bg-violet-400/70";
    default:                   return "bg-zinc-400/70";
  }
}

export default async function AnalyticsPage() {
  const leads = await fetchLeads();
  const total = leads.length;

  const newCount    = leads.filter((l) => l.status === "new").length;
  const bookedCount = leads.filter((l) => l.status === "booked").length;
  const conversionRate =
    total > 0 ? Math.round((bookedCount / total) * 100) : 0;

  // Source breakdown — always show all 5 known sources
  const sourceBreakdown: BreakdownItem[] = KNOWN_SOURCES.map((src) => {
    const count = leads.filter((l) => l.source === src).length;
    return {
      label: src,
      count,
      percentage: total > 0 ? Math.round((count / total) * 100) : 0,
    };
  }).sort((a, b) => b.count - a.count);

  // Offer breakdown
  const offerBreakdown = groupBy(
    leads,
    (l) =>
      OFFER_LABELS[l.offer_key ?? ""] ??
      l.offer_key ??
      "No Discount",
    total,
  );

  // Campaign breakdown — top 5
  const campaignBreakdown = groupBy(
    leads,
    (l) => l.campaign_slug?.trim() || "Direct",
    total,
  ).slice(0, 5);

  const topSource = sourceBreakdown.find((s) => s.count > 0) ?? null;
  const recentLeads = leads.slice(0, 5);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,_rgba(212,175,55,0.16),_transparent_34%),linear-gradient(180deg,#111113_0%,#09090B_45%,#050506_100%)] p-8 text-[#FAFAFA]">
      {/* Header */}
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#D4AF37]">
          Insights — Performance Tracking
        </p>

        <h1 className="mt-4 text-6xl font-black tracking-tight">Analytics</h1>

        <p className="mt-5 max-w-3xl text-lg leading-8 text-zinc-300">
          Real-time insights from your lead pipeline and active campaign
          promotions.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="mt-10 grid grid-cols-2 gap-6 lg:grid-cols-4">
        <SummaryCard
          label="Total Leads"
          value={total > 0 ? String(total) : "—"}
          icon={<Users />}
        />
        <SummaryCard
          label="New Leads"
          value={total > 0 ? String(newCount) : "—"}
          icon={<Clock />}
        />
        <SummaryCard
          label="Booked"
          value={total > 0 ? String(bookedCount) : "—"}
          icon={<UserCheck />}
        />
        <SummaryCard
          label="Conversion Rate"
          value={total > 0 ? `${conversionRate}%` : "—"}
          icon={<TrendingUp />}
        />
      </div>

      {/* Breakdowns row */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Source Breakdown */}
        <div className="rounded-3xl border border-[#D4AF37]/15 bg-[#18181B]/95 p-6">
          <SectionLabel>Lead Source Breakdown</SectionLabel>

          {total === 0 ? (
            <EmptyMessage>No lead data yet.</EmptyMessage>
          ) : (
            <div className="mt-5 space-y-4">
              {sourceBreakdown.map((item) => (
                <BreakdownRow
                  key={item.label}
                  item={item}
                  barClass={sourceBarClass(item.label)}
                  hasData={total > 0}
                />
              ))}
            </div>
          )}
        </div>

        {/* Offer Breakdown */}
        <div className="rounded-3xl border border-[#D4AF37]/15 bg-[#18181B]/95 p-6">
          <SectionLabel>Offer Breakdown</SectionLabel>

          {offerBreakdown.length === 0 ? (
            <EmptyMessage>No offer data yet.</EmptyMessage>
          ) : (
            <div className="mt-5 space-y-4">
              {offerBreakdown.map((item) => (
                <BreakdownRow
                  key={item.label}
                  item={item}
                  barClass="bg-[#D4AF37]/60"
                  hasData={total > 0}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Campaign + Top Source row */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Campaign Breakdown */}
        <div className="rounded-3xl border border-[#D4AF37]/15 bg-[#18181B]/95 p-6">
          <SectionLabel>Campaign Breakdown</SectionLabel>
          <p className="mt-1 text-xs text-zinc-600">Top 5 by lead volume</p>

          {campaignBreakdown.length === 0 ? (
            <EmptyMessage>No campaign data yet.</EmptyMessage>
          ) : (
            <div className="mt-5 space-y-4">
              {campaignBreakdown.map((item) => (
                <BreakdownRow
                  key={item.label}
                  item={item}
                  barClass="bg-amber-400/60"
                  hasData={total > 0}
                  mono
                />
              ))}
            </div>
          )}
        </div>

        {/* Top Performing Source */}
        <div className="rounded-3xl border border-[#D4AF37]/20 bg-[#18181B]/95 p-6">
          <div className="flex items-center gap-2">
            <Star size={15} className="text-[#D4AF37]" />
            <SectionLabel>Top Performing Source</SectionLabel>
          </div>

          {!topSource ? (
            <EmptyMessage>No data yet.</EmptyMessage>
          ) : (
            <div className="mt-6">
              <div className="rounded-2xl border border-[#D4AF37]/20 bg-[#D4AF37]/5 p-5">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D4AF37]">
                  Highest Volume
                </p>

                <p className="mt-3 text-3xl font-black text-[#FAFAFA]">
                  {topSource.label}
                </p>

                <div className="mt-4 flex items-end gap-4">
                  <div>
                    <p className="text-4xl font-black text-[#D4AF37]">
                      {topSource.count}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">Total leads</p>
                  </div>

                  <div className="mb-1">
                    <p className="text-2xl font-black text-zinc-400">
                      {topSource.percentage}%
                    </p>
                    <p className="mt-1 text-xs text-zinc-600">
                      of all lead sources
                    </p>
                  </div>
                </div>
              </div>

              {/* Rest of sources ranked */}
              <div className="mt-4 space-y-2">
                {sourceBreakdown
                  .filter((s) => s.label !== topSource.label && s.count > 0)
                  .map((s, i) => (
                    <div
                      key={s.label}
                      className="flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-4 text-zinc-600">
                          {i + 2}
                        </span>
                        <span className="text-zinc-400">{s.label}</span>
                      </div>
                      <span className="font-bold text-zinc-300">
                        {s.count}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Lead Activity */}
      <div className="mt-6 rounded-3xl border border-[#D4AF37]/15 bg-[#18181B]/95 p-6">
        <div className="flex items-center gap-2">
          <Activity size={15} className="text-[#D4AF37]" />
          <SectionLabel>Recent Lead Activity</SectionLabel>
          <span className="ml-auto text-xs text-zinc-600">Newest 5</span>
        </div>

        {recentLeads.length === 0 ? (
          <EmptyMessage>No recent activity.</EmptyMessage>
        ) : (
          <div className="mt-5 divide-y divide-white/[0.04]">
            {recentLeads.map((lead) => {
              const offerLabel =
                OFFER_LABELS[lead.offer_key ?? ""] ??
                lead.offer_key ??
                "—";

              return (
                <div
                  key={lead.id}
                  className="flex items-center gap-4 py-3.5 first:pt-0 last:pb-0"
                >
                  {/* Name */}
                  <p className="min-w-0 flex-1 truncate font-black text-[#FAFAFA]">
                    {lead.customer_name ?? "Unknown"}
                  </p>

                  {/* Source badge */}
                  <span
                    className={`hidden shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-bold sm:inline-block ${sourceBadgeClass(lead.source)}`}
                  >
                    {lead.source ?? "Widget"}
                  </span>

                  {/* Offer */}
                  <span className="hidden shrink-0 text-xs text-zinc-500 lg:block">
                    {offerLabel}
                  </span>

                  {/* Date */}
                  <span className="shrink-0 text-xs text-zinc-600">
                    {formatDate(lead.created_at)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Shared components ──────────────────────────────────────────────────────

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="text-sm font-black uppercase tracking-[0.2em] text-zinc-300">
      {children}
    </p>
  );
}

function EmptyMessage({ children }: { children: ReactNode }) {
  return (
    <p className="mt-5 text-sm text-zinc-600">{children}</p>
  );
}

function BreakdownRow({
  item,
  barClass,
  hasData,
  mono = false,
}: {
  item: BreakdownItem;
  barClass: string;
  hasData: boolean;
  mono?: boolean;
}) {
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <span
          className={`min-w-0 flex-1 truncate text-sm font-semibold text-zinc-300 ${mono ? "font-mono text-xs" : ""}`}
        >
          {item.label}
        </span>

        <div className="flex shrink-0 items-center gap-3">
          <span className="text-xs text-zinc-500">{item.percentage}%</span>
          <span className="w-6 text-right text-sm font-black text-[#FAFAFA]">
            {item.count}
          </span>
        </div>
      </div>

      <div className="mt-2 h-1 rounded-full bg-white/[0.06]">
        {hasData && item.count > 0 && (
          <div
            className={`h-1 rounded-full transition-all ${barClass}`}
            style={{ width: `${Math.min(item.percentage, 100)}%` }}
          />
        )}
      </div>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-[#D4AF37]/15 bg-[#18181B]/95 p-6">
      <div className="flex items-center justify-between">
        <div className="rounded-2xl bg-[#D4AF37]/15 p-3 text-[#D4AF37]">
          {icon}
        </div>

        <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">
          Total
        </span>
      </div>

      <p className="mt-6 text-4xl font-black text-[#FAFAFA]">{value}</p>
      <p className="mt-2 text-zinc-300">{label}</p>
    </div>
  );
}
