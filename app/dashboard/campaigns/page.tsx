import type { ReactNode } from "react";
import {
  CalendarDays,
  HeartHandshake,
  Megaphone,
  Sparkles,
  Target,
} from "lucide-react";
import { supabaseAdmin } from "@/lib/supabase/server";
import { CampaignCard } from "./campaign-card";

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

type BusinessOfferSettings = {
  holiday_offer_key: string | null;
  evergreen_offer_key: string | null;
  appreciation_offer_key: string | null;
};

const BUCKET = "campaign-images";

const STREAM_DEFAULTS: Record<string, string> = {
  holiday: "percent_10",
  evergreen: "dollars_10",
  appreciation: "percent_10",
};

async function getPrimaryBusinessId(): Promise<string | null> {
  const { data, error } = await supabaseAdmin
    .from("businesses")
    .select("id")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error || !data) return null;
  return data.id;
}

async function getOfferSettings(
  businessId: string,
): Promise<BusinessOfferSettings | null> {
  const { data, error } = await supabaseAdmin
    .from("business_offer_settings")
    .select("holiday_offer_key, evergreen_offer_key, appreciation_offer_key")
    .eq("business_id", businessId)
    .maybeSingle();

  if (error || !data) return null;
  return data;
}

export default async function CampaignsPage() {
  const [campaignResult, businessId] = await Promise.all([
    supabaseAdmin
      .from("ncae_selected_campaigns_today")
      .select("id, category, slug, title, image_path, campaign_type, style, priority")
      .order("priority", { ascending: true }),
    getPrimaryBusinessId(),
  ]);

  const { data, error } = campaignResult;
  const campaigns = (data ?? []) as Campaign[];

  const offerSettings = businessId
    ? await getOfferSettings(businessId)
    : null;

  const holidayCount = campaigns.filter((c) => c.category === "holiday").length;
  const evergreenCount = campaigns.filter((c) => c.category === "evergreen").length;
  const appreciationCount = campaigns.filter((c) => c.category === "appreciation").length;

  function imageUrl(path: string) {
    return supabaseAdmin.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  }

  function currentOfferKey(category: string): string {
    if (category === "holiday")
      return offerSettings?.holiday_offer_key ?? STREAM_DEFAULTS.holiday;
    if (category === "evergreen")
      return offerSettings?.evergreen_offer_key ?? STREAM_DEFAULTS.evergreen;
    if (category === "appreciation")
      return offerSettings?.appreciation_offer_key ?? STREAM_DEFAULTS.appreciation;
    return "no_discount";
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

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-3">
        {campaigns.map((campaign) => (
          <CampaignCard
            key={campaign.id}
            id={campaign.id}
            category={campaign.category}
            title={campaign.title}
            resolvedImageUrl={imageUrl(campaign.image_path)}
            image_path={campaign.image_path}
            style={campaign.style}
            campaign_type={campaign.campaign_type}
            priority={campaign.priority}
            businessId={businessId}
            currentOfferKey={currentOfferKey(campaign.category)}
          />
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
