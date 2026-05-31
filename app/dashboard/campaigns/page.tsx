import type { ReactNode } from "react";
import {
  CalendarDays,
  CheckCircle2,
  HeartHandshake,
  Megaphone,
  Sparkles,
  Tag,
  Target,
} from "lucide-react";
import { supabaseAdmin } from "@/lib/supabase/server";
import { OFFER_OPTIONS } from "@/lib/promotions/offer-options";

export const dynamic = "force-dynamic";

type Campaign = {
  id: string;
  category: string;
  slug: string;
  title: string;
  image_path: string;
  campaign_type: string | null;
  style: string | null;
  priority: number | null;
};

const BUCKET = "campaign-images";

export default async function CampaignsPage() {
  const { data, error } = await supabaseAdmin
    .from("ncae_selected_campaigns_today")
    .select(
      "id, category, slug, title, image_path, campaign_type, style, priority"
    )
    .order("priority", { ascending: true });

  const campaigns = (data ?? []) as Campaign[];

  const holidayCount = campaigns.filter(
    (c) => c.category === "holiday"
  ).length;

  const evergreenCount = campaigns.filter(
    (c) => c.category === "evergreen"
  ).length;

  const appreciationCount = campaigns.filter(
    (c) => c.category === "appreciation"
  ).length;

  function imageUrl(path: string) {
    return supabaseAdmin.storage
      .from(BUCKET)
      .getPublicUrl(path).data.publicUrl;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black p-8 text-red-400">
        Error loading campaigns: {error.message}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,_rgba(212,175,55,0.16),_transparent_34%),linear-gradient(180deg,#111113_0%,#09090B_45%,#050506_100%)] p-8 text-[#FAFAFA]">
      <div className="flex items-start justify-between gap-8">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#D4AF37]">
            New Client Acquisition Engine
          </p>

          <h1 className="mt-4 text-6xl font-black tracking-tight">
            Selected Campaigns
          </h1>

          <p className="mt-5 max-w-3xl text-lg leading-8 text-zinc-300">
            One active campaign selected per category using scheduling,
            priority, and intelligent campaign selection logic.
          </p>
        </div>

        <button className="flex items-center gap-2 rounded-2xl bg-[#D4AF37] px-6 py-4 font-black text-black shadow-[0_0_30px_rgba(212,175,55,0.22)] transition hover:bg-[#FACC15]">
          <Megaphone size={18} />
          Campaign Library
        </button>
      </div>

      <div className="mt-10 grid grid-cols-4 gap-5">
        <SummaryCard
          label="Displayed Campaigns"
          value={String(campaigns.length)}
          icon={<Sparkles />}
        />

        <SummaryCard
          label="Holiday Active"
          value={String(holidayCount)}
          icon={<CalendarDays />}
        />

        <SummaryCard
          label="Evergreen Active"
          value={String(evergreenCount)}
          icon={<Target />}
        />

        <SummaryCard
          label="Appreciation Active"
          value={String(appreciationCount)}
          icon={<HeartHandshake />}
        />
      </div>

      <div className="mt-10 rounded-[2rem] border border-[#D4AF37]/15 bg-[#18181B]/95 p-6 shadow-[0_0_40px_rgba(212,175,55,0.05)]">
        <div className="flex items-center gap-3 border-b border-white/10 pb-5">
          <div className="rounded-2xl bg-[#D4AF37]/15 p-3 text-[#D4AF37]">
            <Tag size={20} />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#D4AF37]">
              Offer Options
            </p>

            <h3 className="mt-1 text-2xl font-black text-[#FAFAFA]">
              Available Offer Modifiers
            </h3>
          </div>
        </div>

        <p className="mt-4 text-sm leading-6 text-zinc-400">
          These are the platform-approved offer choices. Each business selects
          one per stream via their offer settings. Selected offers are stored in{" "}
          <code className="rounded bg-white/5 px-1 py-0.5 font-mono text-xs text-zinc-300">
            business_offer_settings
          </code>{" "}
          and resolved at display time. Wire a{" "}
          <code className="rounded bg-white/5 px-1 py-0.5 font-mono text-xs text-zinc-300">
            businessId
          </code>{" "}
          to this page to show per-stream selected offers alongside each
          campaign.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {OFFER_OPTIONS.map((option) => (
            <div
              key={option.key}
              className="rounded-2xl border border-white/5 bg-black/40 px-4 py-3"
            >
              <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">
                {option.key}
              </p>

              <p className="mt-1.5 text-sm font-bold text-zinc-200">
                {option.label}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {(["holiday", "evergreen", "appreciation"] as const).map(
            (stream) => (
              <div
                key={stream}
                className="rounded-3xl border border-[#D4AF37]/10 bg-black/30 p-5"
              >
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D4AF37]">
                  {stream} stream
                </p>

                <p className="mt-2 text-sm font-semibold text-zinc-400">
                  Selected offer: requires business_id
                </p>
              </div>
            ),
          )}
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-3">
        {campaigns.map((campaign) => (
          <div
            key={campaign.id}
            className="overflow-hidden rounded-3xl border border-[#D4AF37]/15 bg-[#18181B]/95 transition hover:border-[#D4AF37]/50 hover:shadow-[0_0_45px_rgba(212,175,55,0.08)]"
          >
            <div className="aspect-[5/6] bg-black/40">
              <img
                src={imageUrl(campaign.image_path)}
                alt={campaign.title}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#D4AF37]">
                    {campaign.category}
                  </p>

                  <h2 className="mt-3 text-3xl font-black">
                    {campaign.title}
                  </h2>
                </div>

                <span className="rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3 py-1 text-xs font-black uppercase tracking-wide text-[#D4AF37]">
                  Active
                </span>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                <Metric
                  label="Style"
                  value={campaign.style ?? "standard"}
                />

                <Metric
                  label="Type"
                  value={campaign.campaign_type ?? campaign.category}
                />

                <Metric
                  label="Priority"
                  value={String(campaign.priority ?? 999)}
                />
              </div>

              <p className="mt-5 text-sm text-zinc-400">
                {campaign.image_path}
              </p>
            </div>
          </div>
        ))}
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