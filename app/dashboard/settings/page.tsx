import type { ReactNode } from "react";
import {
  Activity,
  ArrowUpRight,
  Bell,
  Building2,
  CheckCircle2,
  Globe,
  Lock,
  Mail,
  Phone,
  Tag,
  User,
  Zap,
} from "lucide-react";
import { supabaseAdmin } from "@/lib/supabase/server";
import { OFFER_LABELS } from "@/lib/promotions/offer-options";

export const dynamic = "force-dynamic";

const PRIMARY_BUSINESS_ID = "46df3ef9-3cb0-4b94-92fa-648307797daf";
const WIDGET_URL = `https://client-acquisition-engine-eta.vercel.app/widget/${PRIMARY_BUSINESS_ID}`;

const STREAM_DEFAULTS: Record<string, string> = {
  holiday: "percent_10",
  evergreen: "dollars_10",
  early_bird: "percent_10",
  appreciation: "percent_10",
};

type BusinessProfile = {
  id: string;
  business_name: string | null;
  owner_name: string | null;
  email: string | null;
  phone: string | null;
  website_url: string | null;
  timezone: string | null;
  status: string | null;
};

type SystemStatus = {
  campaignCount: number;
  leadCount: number;
  notifPendingCount: number;
};

async function fetchBusiness(): Promise<BusinessProfile> {
  const fallback: BusinessProfile = {
    id: PRIMARY_BUSINESS_ID,
    business_name: null,
    owner_name: null,
    email: null,
    phone: null,
    website_url: null,
    timezone: null,
    status: null,
  };

  const { data, error } = await supabaseAdmin
    .from("businesses")
    .select("id, business_name, timezone, status")
    .eq("id", PRIMARY_BUSINESS_ID)
    .maybeSingle();

  if (error || !data) return fallback;

  const base = data as Record<string, unknown>;

  // Extended columns may not exist yet — query separately with graceful fallback
  const { data: ext } = await supabaseAdmin
    .from("businesses")
    .select("owner_name, email, phone, website_url")
    .eq("id", PRIMARY_BUSINESS_ID)
    .maybeSingle();

  const e = (ext ?? {}) as Record<string, unknown>;

  return {
    id: PRIMARY_BUSINESS_ID,
    business_name: (base.business_name as string | null) ?? null,
    timezone: (base.timezone as string | null) ?? null,
    status: (base.status as string | null) ?? null,
    owner_name: ("owner_name" in e ? (e.owner_name as string | null) : null) ?? null,
    email: ("email" in e ? (e.email as string | null) : null) ?? null,
    phone: ("phone" in e ? (e.phone as string | null) : null) ?? null,
    website_url: ("website_url" in e ? (e.website_url as string | null) : null) ?? null,
  };
}

async function fetchOfferSettings(): Promise<Record<string, string>> {
  const { data } = await supabaseAdmin
    .from("business_offer_settings")
    .select("stream_key, offer_key")
    .eq("business_id", PRIMARY_BUSINESS_ID);

  if (!data) return {};
  return Object.fromEntries(
    (data as { stream_key: string; offer_key: string }[]).map((r) => [
      r.stream_key,
      r.offer_key,
    ]),
  );
}

const EARLY_BIRD_LIMIT_LABELS: Record<string, string> = {
  unlimited:        "Unlimited",
  once_per_day:     "Once per customer per day",
  once_per_week:    "Once per customer per week",
  once_per_2_weeks: "Once per customer every 2 weeks",
  once_per_month:   "Once per customer per month",
};

async function fetchEarlyBirdLimit(): Promise<string> {
  const { data, error } = await supabaseAdmin
    .from("ncae_business_campaign_settings")
    .select("setting_value")
    .eq("business_id", PRIMARY_BUSINESS_ID)
    .eq("setting_key", "early_bird_usage_limit")
    .maybeSingle();

  if (error) return "unlimited";
  return data?.setting_value ?? "unlimited";
}

async function fetchSystemStatus(): Promise<SystemStatus> {
  const [campaigns, leads, notifs] = await Promise.all([
    supabaseAdmin
      .from("ncae_selected_campaigns_today")
      .select("*", { count: "exact", head: true }),
    supabaseAdmin
      .from("ncae_leads")
      .select("*", { count: "exact", head: true }),
    supabaseAdmin
      .from("ncae_lead_notifications")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending"),
  ]);

  return {
    campaignCount: campaigns.count ?? 0,
    leadCount: leads.count ?? 0,
    notifPendingCount: notifs.count ?? 0,
  };
}

export default async function SettingsPage() {
  const [business, offerSettings, status, earlyBirdLimit] = await Promise.all([
    fetchBusiness(),
    fetchOfferSettings(),
    fetchSystemStatus(),
    fetchEarlyBirdLimit(),
  ]);

  function offerLabelForStream(streamKey: string): string {
    const key = offerSettings[streamKey] ?? STREAM_DEFAULTS[streamKey] ?? "percent_10";
    return OFFER_LABELS[key] ?? key;
  }

  const offerStreams = [
    { streamKey: "holiday",     label: "Holiday Offer" },
    { streamKey: "evergreen",   label: "Evergreen Offer" },
    { streamKey: "early_bird",  label: "Early Bird Offer" },
    { streamKey: "appreciation", label: "Appreciation Offer" },
  ];

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,_rgba(212,175,55,0.16),_transparent_34%),linear-gradient(180deg,#111113_0%,#09090B_45%,#050506_100%)] p-8 text-[#FAFAFA]">
      {/* Header */}
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#D4AF37]">
          Configuration — Account & Preferences
        </p>

        <h1 className="mt-4 text-6xl font-black tracking-tight">Settings</h1>

        <p className="mt-5 max-w-3xl text-lg leading-8 text-zinc-300">
          View your business profile, widget configuration, campaign offer
          settings, and live system status.
        </p>
      </div>

      {/* System Status Cards */}
      <div className="mt-10 grid grid-cols-2 gap-6 lg:grid-cols-4">
        <StatusCard
          label="Campaign Engine"
          value={status.campaignCount > 0 ? `${status.campaignCount} Active` : "Inactive"}
          active={status.campaignCount > 0}
          icon={<Zap />}
        />
        <StatusCard
          label="Widget"
          value="Active"
          active
          icon={<Globe />}
        />
        <StatusCard
          label="Lead Capture"
          value={status.leadCount > 0 ? `${status.leadCount} Leads` : "Active"}
          active
          icon={<Activity />}
        />
        <StatusCard
          label="Notifications Pending"
          value={String(status.notifPendingCount)}
          active={status.notifPendingCount === 0}
          icon={<Bell />}
        />
      </div>

      {/* Business Profile */}
      <div className="mt-8 rounded-3xl border border-[#D4AF37]/15 bg-[#18181B]/95 p-6">
        <div className="flex items-center gap-2">
          <Building2 size={15} className="text-[#D4AF37]" />
          <SectionLabel>Business Profile</SectionLabel>
          <span className="ml-auto flex items-center gap-1.5 rounded-full border border-zinc-700/50 bg-zinc-800/60 px-3 py-1 text-xs font-bold text-zinc-500">
            <Lock size={10} />
            Editing coming soon
          </span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <ProfileField
            label="Business Name"
            value={business.business_name}
            icon={<Building2 size={13} />}
          />
          <ProfileField
            label="Owner Name"
            value={business.owner_name}
            icon={<User size={13} />}
          />
          <ProfileField
            label="Email"
            value={business.email}
            icon={<Mail size={13} />}
          />
          <ProfileField
            label="Phone"
            value={business.phone}
            icon={<Phone size={13} />}
          />
          <ProfileField
            label="Website URL"
            value={business.website_url}
            icon={<Globe size={13} />}
          />
          <ProfileField
            label="Timezone"
            value={business.timezone}
            icon={<Activity size={13} />}
          />
        </div>

        <div className="mt-4 flex items-center gap-2">
          <div
            className={`h-2 w-2 rounded-full ${business.status === "active" ? "bg-emerald-400" : "bg-zinc-500"}`}
          />
          <span className="text-xs font-semibold text-zinc-400">
            Status:{" "}
            <span className={business.status === "active" ? "text-emerald-400" : "text-zinc-500"}>
              {business.status ?? "—"}
            </span>
          </span>
        </div>
      </div>

      {/* Widget Configuration */}
      <div className="mt-6 rounded-3xl border border-[#D4AF37]/15 bg-[#18181B]/95 p-6">
        <div className="flex items-center gap-2">
          <Globe size={15} className="text-[#D4AF37]" />
          <SectionLabel>Widget Configuration</SectionLabel>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {/* Widget URL */}
          <div className="col-span-full sm:col-span-2">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500">
              Widget URL
            </p>
            <div className="mt-2 flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-black/30 px-4 py-3">
              <p className="min-w-0 flex-1 truncate font-mono text-xs text-zinc-300">
                {WIDGET_URL}
              </p>
              <a
                href={WIDGET_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 text-zinc-500 transition hover:text-[#D4AF37]"
                aria-label="Open widget"
              >
                <ArrowUpRight size={14} />
              </a>
            </div>
          </div>

          {/* Embed Ready */}
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500">
              Embed Ready
            </p>
            <div className="mt-2 flex items-center gap-2 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3">
              <CheckCircle2 size={14} className="shrink-0 text-emerald-400" />
              <span className="text-sm font-bold text-emerald-400">Yes</span>
            </div>
          </div>

          {/* Business ID */}
          <div className="col-span-full">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500">
              Business ID
            </p>
            <div className="mt-2 rounded-2xl border border-white/[0.06] bg-black/30 px-4 py-3">
              <p className="font-mono text-xs text-zinc-400">{PRIMARY_BUSINESS_ID}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Campaign Offer Configuration */}
      <div className="mt-6 rounded-3xl border border-[#D4AF37]/15 bg-[#18181B]/95 p-6">
        <div className="flex items-center gap-2">
          <Tag size={15} className="text-[#D4AF37]" />
          <SectionLabel>Campaign Offer Configuration</SectionLabel>
          <span className="ml-auto text-xs text-zinc-600">
            Manage in Campaigns
          </span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {offerStreams.map(({ streamKey, label }) => (
            <OfferStreamCard
              key={streamKey}
              label={label}
              offerLabel={offerLabelForStream(streamKey)}
              hasOverride={streamKey in offerSettings}
              usageLimitLabel={
                streamKey === "early_bird"
                  ? (EARLY_BIRD_LIMIT_LABELS[earlyBirdLimit] ?? earlyBirdLimit)
                  : undefined
              }
            />
          ))}
        </div>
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

function StatusCard({
  label,
  value,
  active,
  icon,
}: {
  label: string;
  value: string;
  active: boolean;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-[#D4AF37]/15 bg-[#18181B]/95 p-6">
      <div className="flex items-center justify-between">
        <div className="rounded-2xl bg-[#D4AF37]/15 p-3 text-[#D4AF37]">
          {icon}
        </div>
        <div
          className={`h-2.5 w-2.5 rounded-full ${active ? "bg-emerald-400" : "bg-zinc-600"}`}
        />
      </div>

      <p className="mt-6 text-2xl font-black text-[#FAFAFA]">{value}</p>
      <p className="mt-2 text-sm text-zinc-400">{label}</p>
    </div>
  );
}

function ProfileField({
  label,
  value,
  icon,
}: {
  label: string;
  value: string | null;
  icon: ReactNode;
}) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500">
        {label}
      </p>
      <div className="mt-2 flex items-center gap-2 rounded-2xl border border-white/[0.04] bg-black/20 px-4 py-3 opacity-70">
        <span className="shrink-0 text-zinc-600">{icon}</span>
        <span className="min-w-0 flex-1 truncate text-sm text-zinc-400">
          {value ?? <span className="text-zinc-600">Not set</span>}
        </span>
      </div>
    </div>
  );
}

function OfferStreamCard({
  label,
  offerLabel,
  hasOverride,
  usageLimitLabel,
}: {
  label: string;
  offerLabel: string;
  hasOverride: boolean;
  usageLimitLabel?: string;
}) {
  return (
    <div className="rounded-2xl border border-white/[0.06] bg-black/20 p-5">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500">
        {label}
      </p>

      <p className="mt-3 text-xl font-black text-[#FAFAFA]">{offerLabel}</p>

      <div className="mt-3 flex items-center gap-1.5">
        <div
          className={`h-1.5 w-1.5 rounded-full ${hasOverride ? "bg-[#D4AF37]" : "bg-zinc-600"}`}
        />
        <span className="text-xs text-zinc-600">
          {hasOverride ? "Custom setting" : "Default"}
        </span>
      </div>

      {usageLimitLabel && (
        <div className="mt-3 flex items-center gap-1.5">
          <div className="h-1.5 w-1.5 rounded-full bg-sky-500/60" />
          <span className="text-xs text-zinc-600">
            Usage limit: <span className="text-sky-400">{usageLimitLabel}</span>
          </span>
        </div>
      )}
    </div>
  );
}
