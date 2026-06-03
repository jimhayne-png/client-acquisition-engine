import type { ReactNode } from "react";
import {
  Cake,
  CalendarDays,
  HeartHandshake,
  Megaphone,
  Target,
  Zap,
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
  holiday:      "percent_10",
  evergreen:    "dollars_10",
  appreciation: "percent_10",
  early_bird:   "percent_10",
  birthday:     "percent_50",
};

// ── Data fetchers ─────────────────────────────────────────────────────────────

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

  if (error) return "unlimited";
  return data?.setting_value ?? "unlimited";
}

// Returns the early-bird campaign from ncae_campaigns (management only — not widget logic).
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

// Returns a normal (non-early-bird) evergreen campaign from ncae_campaigns.
// The view ncae_selected_campaigns_today is NOT used here — it may hold an
// early-bird slug in the evergreen slot, which would cause a duplicate card.
async function getNormalEvergreenCampaign(): Promise<Campaign | null> {
  const { data, error } = await supabaseAdmin
    .from("ncae_campaigns")
    .select("id, category, slug, title, image_path, campaign_type, style, priority")
    .eq("category", "evergreen")
    .not("slug", "ilike", "early%")
    .order("priority", { ascending: true })
    .order("title", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error || !data) return null;
  return data as Campaign;
}

// Birthday is sourced directly from ncae_campaigns (never the widget view).
async function getBirthdayCampaign(): Promise<Campaign | null> {
  const { data, error } = await supabaseAdmin
    .from("ncae_campaigns")
    .select("id, category, slug, title, image_path, campaign_type, style, priority")
    .eq("category", "birthday")
    .order("priority", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error || !data) return null;
  return data as Campaign;
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function CampaignsPage() {
  // Holiday and Appreciation still come from the view (one per category, scheduled).
  // Early Bird, normal Evergreen, and Birthday are sourced from ncae_campaigns directly.
  const [selectedResult, businessId, earlyBirdCampaign, normalEvergreenCampaign, birthdayCampaign] =
    await Promise.all([
      supabaseAdmin
        .from("ncae_selected_campaigns_today")
        .select("id, category, slug, title, image_path, campaign_type, style, priority")
        .in("category", ["holiday", "appreciation"])
        .order("priority", { ascending: true }),
      getPrimaryBusinessId(),
      getActiveEarlyBirdCampaign(),
      getNormalEvergreenCampaign(),
      getBirthdayCampaign(),
    ]);

  const { data: selectedData, error } = selectedResult;
  const selectedCampaigns = (selectedData ?? []) as Campaign[];

  const holidayCampaign      = selectedCampaigns.find((c) => c.category === "holiday") ?? null;
  const appreciationCampaign = selectedCampaigns.find((c) => c.category === "appreciation") ?? null;

  const [offerSettings, earlyBirdLimit]: [StreamOfferRow[], string] = businessId
    ? await Promise.all([getOfferSettings(businessId), getEarlyBirdLimit(businessId)])
    : [[], "unlimited"];

  function imageUrl(path: string): string {
    return supabaseAdmin.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  }

  function offerKeyForStream(streamKey: string): string {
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
      {/* Header */}
      <div className="flex items-start justify-between gap-8">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#D4AF37]">
            New Client Acquisition Engine
          </p>

          <h1 className="mt-4 text-6xl font-black tracking-tight">
            Selected Campaigns
          </h1>

          <p className="mt-5 max-w-3xl text-lg leading-8 text-zinc-300">
            One active campaign managed per category. Early Bird, Evergreen, and Birthday
            are tracked separately here — the public widget shows only the three
            scheduled offer slots.
          </p>
        </div>

        <button className="flex shrink-0 items-center gap-2 rounded-2xl bg-[#D4AF37] px-6 py-4 font-black text-black shadow-[0_0_30px_rgba(212,175,55,0.22)] transition hover:bg-[#FACC15]">
          <Megaphone size={18} />
          Campaign Library
        </button>
      </div>

      {/* Summary cards — one per stream */}
      <div className="mt-10 grid grid-cols-2 gap-5 lg:grid-cols-5">
        <SummaryCard
          label="Holiday Active"
          value={holidayCampaign ? "1" : "0"}
          icon={<CalendarDays />}
        />
        <SummaryCard
          label="Early Bird Active"
          value={earlyBirdCampaign ? "1" : "0"}
          icon={<Zap />}
        />
        <SummaryCard
          label="Evergreen Active"
          value={normalEvergreenCampaign ? "1" : "0"}
          icon={<Target />}
        />
        <SummaryCard
          label="Appreciation Active"
          value={appreciationCampaign ? "1" : "0"}
          icon={<HeartHandshake />}
        />
        <SummaryCard
          label="Birthday Active"
          value={birthdayCampaign ? "1" : "0"}
          icon={<Cake />}
        />
      </div>

      {/* Campaign cards — 5 separate streams */}
      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2 xl:grid-cols-5">
        {/* 1. Holiday — from ncae_selected_campaigns_today */}
        {holidayCampaign ? (
          <CampaignCard
            key={holidayCampaign.id}
            id={holidayCampaign.id}
            category={holidayCampaign.category}
            streamKey="holiday"
            title={holidayCampaign.title}
            resolvedImageUrl={imageUrl(holidayCampaign.image_path)}
            image_path={holidayCampaign.image_path}
            style={holidayCampaign.style}
            campaign_type={holidayCampaign.campaign_type}
            priority={holidayCampaign.priority}
            businessId={businessId}
            currentOfferKey={offerKeyForStream("holiday")}
          />
        ) : (
          <EmptySlot label="Holiday" />
        )}

        {/* 2. Early Bird — from ncae_campaigns (slug starts with early%) */}
        {earlyBirdCampaign ? (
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
            currentOfferKey={offerKeyForStream("early_bird")}
            currentEarlyBirdLimit={earlyBirdLimit}
          />
        ) : (
          <EmptySlot label="Early Bird" />
        )}

        {/* 3. Normal Evergreen — from ncae_campaigns directly (slug NOT early%) */}
        {normalEvergreenCampaign ? (
          <CampaignCard
            key={normalEvergreenCampaign.id}
            id={normalEvergreenCampaign.id}
            category={normalEvergreenCampaign.category}
            streamKey="evergreen"
            title={normalEvergreenCampaign.title}
            resolvedImageUrl={imageUrl(normalEvergreenCampaign.image_path)}
            image_path={normalEvergreenCampaign.image_path}
            style={normalEvergreenCampaign.style}
            campaign_type={normalEvergreenCampaign.campaign_type}
            priority={normalEvergreenCampaign.priority}
            businessId={businessId}
            currentOfferKey={offerKeyForStream("evergreen")}
          />
        ) : (
          <EmptySlot label="Evergreen" />
        )}

        {/* 4. Appreciation — from ncae_selected_campaigns_today */}
        {appreciationCampaign ? (
          <CampaignCard
            key={appreciationCampaign.id}
            id={appreciationCampaign.id}
            category={appreciationCampaign.category}
            streamKey="appreciation"
            title={appreciationCampaign.title}
            resolvedImageUrl={imageUrl(appreciationCampaign.image_path)}
            image_path={appreciationCampaign.image_path}
            style={appreciationCampaign.style}
            campaign_type={appreciationCampaign.campaign_type}
            priority={appreciationCampaign.priority}
            businessId={businessId}
            currentOfferKey={offerKeyForStream("appreciation")}
          />
        ) : (
          <EmptySlot label="Appreciation" />
        )}

        {/* 5. Birthday — from ncae_campaigns directly (never the widget view) */}
        {birthdayCampaign ? (
          <CampaignCard
            key={`birthday-${birthdayCampaign.id}`}
            id={birthdayCampaign.id}
            category={birthdayCampaign.category}
            streamKey="birthday"
            title={birthdayCampaign.title}
            resolvedImageUrl={imageUrl(birthdayCampaign.image_path)}
            image_path={birthdayCampaign.image_path}
            style={birthdayCampaign.style}
            campaign_type={birthdayCampaign.campaign_type}
            priority={birthdayCampaign.priority}
            businessId={businessId}
            currentOfferKey={offerKeyForStream("birthday")}
          />
        ) : (
          <EmptySlot label="Birthday" />
        )}
      </div>
    </div>
  );
}

// ── Shared components ─────────────────────────────────────────────────────────

function EmptySlot({ label }: { label: string }) {
  return (
    <div className="flex min-h-[200px] items-center justify-center rounded-3xl border border-white/[0.05] bg-[#18181B]/60 p-6 text-center">
      <p className="text-sm text-zinc-600">No {label} campaign active</p>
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
