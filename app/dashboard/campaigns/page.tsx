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

type StreamOfferRow = {
  stream_key: string;
  offer_key: string;
};

const BUCKET = "campaign-images";

const STREAM_DEFAULTS: Record<string, string> = {
  holiday: "percent_10",
  evergreen: "dollars_10",
  appreciation: "percent_10",
  early_bird: "percent_10",
};

function effectiveStreamKey(
  category: string,
  slug: string,
): "holiday" | "evergreen" | "appreciation" | "early_bird" {
  if (
    category === "evergreen" &&
    (slug.startsWith("early_bird") || slug.startsWith("early-bird"))
  ) {
    return "early_bird";
  }
  return category as "holiday" | "evergreen" | "appreciation";
}

async function getPrimaryBusinessId(): Promise<string | null> {
  const { data, error } = await supabaseAdmin
    .from("businesses")
    .select("id")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("[CampaignsPage] getPrimaryBusinessId error:", error.message);
    return null;
  }

  console.log("[CampaignsPage] businessId resolved:", data?.id ?? "null — no businesses found");
  return data?.id ?? null;
}

async function getOfferSettings(businessId: string): Promise<StreamOfferRow[]> {
  const { data, error } = await supabaseAdmin
    .from("business_offer_settings")
    .select("stream_key, offer_key")
    .eq("business_id", businessId);

  if (error || !data) return [];
  return data;
}

async function getEarlyBirdLimit(businessId: string): Promise<string> {
  const { data, error } = await supabaseAdmin
    .from("ncae_business_campaign_settings")
    .select("setting_value")
    .eq("business_id", businessId)
    .eq("setting_key", "early_bird_usage_limit")
    .maybeSingle();

  if (error) return "unlimited"; // table may not exist yet
  return data?.setting_value ?? "unlimited";
}

async function getActiveEarlyBirdCampaign(): Promise<Campaign | null> {
  const { data, error } = await supabaseAdmin
    .from("ncae_campaigns")
    .select("id, category, slug, title, image_path, campaign_type, style, priority")
    .ilike("slug", "early%")
    .order("priority", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error || !data) return null;
  return data as Campaign;
}

export default async function CampaignsPage() {
  const [campaignResult, businessId, earlyBirdCampaign] = await Promise.all([
    supabaseAdmin
      .from("ncae_selected_campaigns_today")
      .select("id, category, slug, title, image_path, campaign_type, style, priority")
      .order("priority", { ascending: true }),
    getPrimaryBusinessId(),
    getActiveEarlyBirdCampaign(),
  ]);

  const { data, error } = campaignResult;
  const campaigns = (data ?? []) as Campaign[];

  const [offerSettings, earlyBirdLimit]: [StreamOfferRow[], string] =
    businessId
      ? await Promise.all([getOfferSettings(businessId), getEarlyBirdLimit(businessId)])
      : [[], "unlimited"];

  const holidayCount = campaigns.filter((c) => c.category === "holiday").length;
  const evergreenCount = campaigns.filter((c) => c.category === "evergreen").length;
  const appreciationCount = campaigns.filter((c) => c.category === "appreciation").length;

  function imageUrl(path: string) {
    return supabaseAdmin.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  }

  function currentOfferKey(category: string, slug: string): string {
    const streamKey = effectiveStreamKey(category, slug);
    const row = offerSettings.find((s) => s.stream_key === streamKey);
    return row?.offer_key ?? STREAM_DEFAULTS[streamKey] ?? "no_discount";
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
        {/* Holiday */}
        {campaigns
          .filter((c) => c.category === "holiday")
          .map((campaign) => (
            <CampaignCard
              key={campaign.id}
              id={campaign.id}
              category={campaign.category}
              streamKey={effectiveStreamKey(campaign.category, campaign.slug)}
              title={campaign.title}
              resolvedImageUrl={imageUrl(campaign.image_path)}
              image_path={campaign.image_path}
              style={campaign.style}
              campaign_type={campaign.campaign_type}
              priority={campaign.priority}
              businessId={businessId}
              currentOfferKey={currentOfferKey(campaign.category, campaign.slug)}
            />
          ))}

        {/* Evergreen */}
        {campaigns
          .filter((c) => c.category === "evergreen")
          .map((campaign) => (
            <CampaignCard
              key={campaign.id}
              id={campaign.id}
              category={campaign.category}
              streamKey={effectiveStreamKey(campaign.category, campaign.slug)}
              title={campaign.title}
              resolvedImageUrl={imageUrl(campaign.image_path)}
              image_path={campaign.image_path}
              style={campaign.style}
              campaign_type={campaign.campaign_type}
              priority={campaign.priority}
              businessId={businessId}
              currentOfferKey={currentOfferKey(campaign.category, campaign.slug)}
            />
          ))}

        {/* Early Bird — always shown when an early bird campaign exists in ncae_campaigns */}
        {earlyBirdCampaign && (
          <CampaignCard
            key={`early-bird-${earlyBirdCampaign.id}`}
            id={earlyBirdCampaign.id}
            category={earlyBirdCampaign.category}
            streamKey="early_bird"
            title={earlyBirdCampaign.title}
            resolvedImageUrl={imageUrl(earlyBirdCampaign.image_path)}
            image_path={earlyBirdCampaign.image_path}
            style={earlyBirdCampaign.style}
            campaign_type={earlyBirdCampaign.campaign_type}
            priority={earlyBirdCampaign.priority}
            businessId={businessId}
            currentOfferKey={currentOfferKey(
              earlyBirdCampaign.category,
              earlyBirdCampaign.slug,
            )}
            currentEarlyBirdLimit={earlyBirdLimit}
          />
        )}

        {/* Appreciation */}
        {campaigns
          .filter((c) => c.category === "appreciation")
          .map((campaign) => (
            <CampaignCard
              key={campaign.id}
              id={campaign.id}
              category={campaign.category}
              streamKey={effectiveStreamKey(campaign.category, campaign.slug)}
              title={campaign.title}
              resolvedImageUrl={imageUrl(campaign.image_path)}
              image_path={campaign.image_path}
              style={campaign.style}
              campaign_type={campaign.campaign_type}
              priority={campaign.priority}
              businessId={businessId}
              currentOfferKey={currentOfferKey(campaign.category, campaign.slug)}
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
