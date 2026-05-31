import type { ReactNode } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Gift,
  HeartHandshake,
  Megaphone,
  Plus,
  Sparkles,
  Target,
} from "lucide-react";

const campaigns = [
  {
    title: "Summer Reset Campaign",
    type: "Bi-Weekly Holiday Campaign",
    status: "Active",
    window: "May 20 – June 3",
    goal: "New client appointments",
    leads: 18,
    icon: CalendarDays,
  },
  {
    title: "Teacher Appreciation Week",
    type: "Weekly Appreciation Campaign",
    status: "Rotating",
    window: "This Week",
    goal: "Local audience engagement",
    leads: 11,
    icon: HeartHandshake,
  },
  {
    title: "Gift Certificate Promotion",
    type: "Gift Campaign",
    status: "Active",
    window: "Always Available",
    goal: "Immediate cash flow",
    leads: 7,
    icon: Gift,
  },
  {
    title: "Early Bird Offer",
    type: "Evergreen Offer",
    status: "Evergreen",
    window: "Ongoing",
    goal: "Fill slower appointment times",
    leads: 9,
    icon: Megaphone,
  },
];

export default function CampaignsPage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,_rgba(212,175,55,0.16),_transparent_34%),linear-gradient(180deg,#111113_0%,#09090B_45%,#050506_100%)] p-8 text-[#FAFAFA]">
      <div className="flex items-start justify-between gap-8">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#D4AF37]">
            Campaign Rotation Engine
          </p>

          <h1 className="mt-4 text-6xl font-black tracking-tight">
            Managed Campaigns
          </h1>

          <p className="mt-5 max-w-3xl text-lg leading-8 text-zinc-300">
            View active promotions, rotating appreciation campaigns, evergreen
            offers, and gift certificate campaigns from one control center.
          </p>
        </div>

        <button className="flex items-center gap-2 rounded-2xl bg-[#D4AF37] px-6 py-4 font-black text-black shadow-[0_0_30px_rgba(212,175,55,0.22)] transition hover:bg-[#FACC15]">
          <Plus size={18} />
          Add Campaign
        </button>
      </div>

      <div className="mt-10 grid grid-cols-4 gap-5">
        <SummaryCard label="Live Campaigns" value="6" icon={<Sparkles />} />
        <SummaryCard label="New Opportunities" value="48" icon={<Target />} />
        <SummaryCard label="Gift Campaign Activity" value="21" icon={<Gift />} />
        <SummaryCard label="Active This Week" value="3" icon={<CheckCircle2 />} />
      </div>

      <div className="mt-10 grid grid-cols-2 gap-6">
        {campaigns.map((campaign) => {
          const Icon = campaign.icon;

          return (
            <div
              key={campaign.title}
              className="rounded-3xl border border-[#D4AF37]/15 bg-[#18181B]/95 p-6 transition hover:border-[#D4AF37]/50 hover:shadow-[0_0_45px_rgba(212,175,55,0.08)]"
            >
              <div className="flex items-start justify-between">
                <div className="rounded-2xl bg-[#D4AF37]/15 p-3 text-[#D4AF37]">
                  <Icon size={24} />
                </div>

                <span className="rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3 py-1 text-xs font-black uppercase tracking-wide text-[#D4AF37]">
                  {campaign.status}
                </span>
              </div>

              <p className="mt-6 text-sm font-bold uppercase tracking-[0.18em] text-[#D4AF37]">
                {campaign.type}
              </p>

              <h2 className="mt-3 text-3xl font-black">
                {campaign.title}
              </h2>

              <div className="mt-5 grid grid-cols-3 gap-3">
                <Metric label="Window" value={campaign.window} />
                <Metric label="Goal" value={campaign.goal} />
                <Metric label="Leads" value={String(campaign.leads)} />
              </div>

              <button className="mt-6 text-sm font-bold text-[#D4AF37]">
                View Campaign →
              </button>
            </div>
          );
        })}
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
          Live
        </span>
      </div>

      <p className="mt-6 text-4xl font-black">{value}</p>
      <p className="mt-2 text-zinc-300">{label}</p>
    </div>
  );
}

function Metric({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-white/5 bg-black/40 p-4">
      <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">
        {label}
      </p>

      <p className="mt-2 text-sm font-bold text-zinc-200">
        {value}
      </p>
    </div>
  );
}