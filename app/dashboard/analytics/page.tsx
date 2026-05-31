import { ArrowUpRight, BarChart2, Eye, MousePointerClick, TrendingUp } from "lucide-react";
import type { ReactNode } from "react";

export default function AnalyticsPage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,_rgba(212,175,55,0.16),_transparent_34%),linear-gradient(180deg,#111113_0%,#09090B_45%,#050506_100%)] p-8 text-[#FAFAFA]">
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#D4AF37]">
          Insights — Performance Tracking
        </p>

        <h1 className="mt-4 text-6xl font-black tracking-tight">Analytics</h1>

        <p className="mt-5 max-w-3xl text-lg leading-8 text-zinc-300">
          Monitor campaign performance, track lead conversion rates, and
          measure the ROI of your promotional activity over time.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-6 lg:grid-cols-4">
        <StatCard label="Widget Views"    value="—" icon={<Eye />} />
        <StatCard label="Link Clicks"     value="—" icon={<MousePointerClick />} />
        <StatCard label="Conversion Rate" value="—" icon={<TrendingUp />} />
        <StatCard label="Revenue Impact"  value="—" icon={<BarChart2 />} />
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <PlaceholderCard
          title="Campaign Performance"
          description="Track impressions, clicks, and conversions for each active campaign by category and date range."
          badge="Ready for buildout"
        />

        <PlaceholderCard
          title="Lead Funnel Report"
          description="Visualize how leads move from first contact through booking and conversion."
          badge="Ready for buildout"
        />

        <PlaceholderCard
          title="Revenue Attribution"
          description="Connect converted leads to specific campaigns to measure true promotional ROI."
          badge="Coming soon"
        />

        <PlaceholderCard
          title="Trend Forecasting"
          description="AI-powered projections based on historical campaign data and seasonal patterns."
          badge="Coming soon"
        />
      </div>
    </div>
  );
}

function StatCard({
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

function PlaceholderCard({
  title,
  description,
  badge,
}: {
  title: string;
  description: string;
  badge: string;
}) {
  return (
    <div className="rounded-3xl border border-[#D4AF37]/15 bg-[#18181B]/95 p-6 transition hover:border-[#D4AF37]/40">
      <div className="flex items-start justify-between gap-4">
        <h3 className="text-2xl font-black text-[#FAFAFA]">{title}</h3>

        <span className="shrink-0 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3 py-1 text-xs font-black uppercase tracking-wide text-[#D4AF37]">
          {badge}
        </span>
      </div>

      <p className="mt-4 leading-7 text-zinc-300">{description}</p>

      <button className="mt-6 flex items-center gap-2 text-sm font-bold text-[#D4AF37]">
        Learn more
        <ArrowUpRight size={16} />
      </button>
    </div>
  );
}
