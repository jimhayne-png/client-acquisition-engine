import type { ReactNode } from "react";
import {
  Globe,
  Layers,
  LayoutTemplate,
  Mail,
  Megaphone,
  MessageSquare,
  MonitorPlay,
  Printer,
  QrCode,
  Reply,
  Share2,
  Sparkles,
} from "lucide-react";
import { supabaseAdmin } from "@/lib/supabase/server";
import { OFFER_LABELS } from "@/lib/promotions/offer-options";
import { CampaignKitCard } from "./campaign-kit-card";

export const dynamic = "force-dynamic";

const BUCKET = "campaign-images";

const PRIMARY_BUSINESS_ID = "46df3ef9-3cb0-4b94-92fa-648307797daf";

const STREAM_DEFAULTS: Record<string, string> = {
  holiday:     "percent_10",
  evergreen:   "dollars_10",
  early_bird:  "percent_10",
  appreciation: "percent_10",
};

type Campaign = {
  id: string;
  category: string;
  slug: string;
  title: string;
  image_path: string;
  campaign_type: string | null;
  style: string | null;
};

type StreamOfferRow = {
  stream_key: string;
  offer_key: string;
};

function isEarlyBirdSlug(slug: string): boolean {
  return slug.startsWith("early_bird") || slug.startsWith("early-bird");
}

function getStreamKey(category: string, slug: string): string {
  if (category === "evergreen" && isEarlyBirdSlug(slug)) return "early_bird";
  return category;
}

function imageUrl(path: string): string {
  return supabaseAdmin.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

function categoryLabel(category: string): string {
  switch (category) {
    case "holiday":      return "Holiday";
    case "evergreen":    return "Evergreen";
    case "appreciation": return "Appreciation";
    default:             return category;
  }
}

async function fetchActiveCampaigns(): Promise<Campaign[]> {
  const { data } = await supabaseAdmin
    .from("ncae_selected_campaigns_today")
    .select("id, category, slug, title, image_path, campaign_type, style")
    .in("category", ["holiday", "evergreen", "appreciation"]);

  return (data ?? []) as Campaign[];
}

async function fetchOfferSettings(): Promise<StreamOfferRow[]> {
  const { data } = await supabaseAdmin
    .from("business_offer_settings")
    .select("stream_key, offer_key")
    .eq("business_id", PRIMARY_BUSINESS_ID);

  return (data ?? []) as StreamOfferRow[];
}

const COPY_EXAMPLES = [
  {
    icon: <Megaphone size={15} />,
    type: "Headline",
    content: "Featured Promotion — Limited Time Only",
    note: "Use as page headline or banner text",
  },
  {
    icon: <Share2 size={15} />,
    type: "Social Caption",
    content:
      "We're running a featured promotion for a limited time. Mention this offer when you contact us to claim it. Valid while it lasts — don't miss out.",
    note: "Instagram / Facebook post body",
  },
  {
    icon: <Mail size={15} />,
    type: "Email Subject",
    content: "Your special offer is waiting — claim it before it expires",
    note: "Subject line for promotional email",
  },
  {
    icon: <MessageSquare size={15} />,
    type: "SMS Message",
    content:
      "Hi! We have a featured promotion available for a limited time. Mention this message when you contact us to claim your offer. Reply STOP to opt out.",
    note: "160-char SMS outreach message",
  },
];

const CONTENT_TEMPLATES = [
  { icon: <Share2 size={18} />,        label: "Social Post",      desc: "Captions and visuals for Instagram and Facebook." },
  { icon: <Mail size={18} />,          label: "Email Campaign",    desc: "Subject lines, headers, and body copy for email sends." },
  { icon: <MessageSquare size={18} />, label: "SMS Message",       desc: "Short-form outreach messages for opted-in contacts." },
  { icon: <QrCode size={18} />,        label: "QR Flyer",          desc: "Printable flyer designs with scannable QR codes." },
  { icon: <MonitorPlay size={18} />,   label: "Website Banner",    desc: "Promotional banners sized for website placements." },
  { icon: <Reply size={18} />,         label: "Follow-Up Message", desc: "Re-engagement copy for leads who haven't responded." },
];

const DISTRIBUTION_CHANNELS = [
  {
    icon: <Globe size={18} />,
    label: "Website Widget",
    desc: "Live and embedded on your site.",
    status: "active" as const,
  },
  {
    icon: <Share2 size={18} />,
    label: "Facebook / Instagram",
    desc: "Post campaign assets to social media.",
    status: "coming" as const,
  },
  {
    icon: <Mail size={18} />,
    label: "Email List",
    desc: "Send promotions to your email contacts.",
    status: "coming" as const,
  },
  {
    icon: <MessageSquare size={18} />,
    label: "SMS List",
    desc: "Text opted-in contacts with offers.",
    status: "coming" as const,
  },
  {
    icon: <Printer size={18} />,
    label: "Print / QR Materials",
    desc: "Generate printable flyers and QR codes.",
    status: "coming" as const,
  },
];

export default async function MarketingCenterPage() {
  const [campaigns, offerSettings] = await Promise.all([
    fetchActiveCampaigns(),
    fetchOfferSettings(),
  ]);

  const orderedCategories = ["holiday", "evergreen", "appreciation"] as const;

  const campaignByCategory = Object.fromEntries(
    orderedCategories.map((cat) => [
      cat,
      campaigns.find((c) => c.category === cat) ?? null,
    ]),
  );

  function resolveStreamKey(campaign: Campaign): string {
    return getStreamKey(campaign.category, campaign.slug);
  }

  function resolveOfferLabel(campaign: Campaign): string {
    const sk = resolveStreamKey(campaign);
    const row = offerSettings.find((s) => s.stream_key === sk);
    const key = row?.offer_key ?? STREAM_DEFAULTS[sk] ?? "percent_10";
    return OFFER_LABELS[key] ?? key;
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,_rgba(212,175,55,0.16),_transparent_34%),linear-gradient(180deg,#111113_0%,#09090B_45%,#050506_100%)] p-8 text-[#FAFAFA]">
      {/* Header */}
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#D4AF37]">
          Marketing — Content & Distribution
        </p>

        <h1 className="mt-4 text-6xl font-black tracking-tight">
          Marketing Center
        </h1>

        <p className="mt-5 max-w-3xl text-lg leading-8 text-zinc-300">
          Create and distribute campaign materials from your active promotions.
        </p>
      </div>

      {/* ── Active Campaign Kit ─────────────────────────────────────────── */}
      <div className="mt-10">
        <div className="flex items-center gap-2">
          <Sparkles size={15} className="text-[#D4AF37]" />
          <SectionLabel>Active Campaign Kit</SectionLabel>
          <span className="ml-auto text-xs text-zinc-600">
            {campaigns.length} of 3 active
          </span>
        </div>

        {campaigns.length === 0 ? (
          <div className="mt-5 rounded-3xl border border-white/[0.05] bg-[#18181B]/95 px-6 py-10 text-center">
            <p className="text-sm text-zinc-600">
              No campaigns selected today. Visit the Campaigns page to activate
              promotions.
            </p>
          </div>
        ) : (
          <div className="mt-5 grid gap-6 lg:grid-cols-3">
            {orderedCategories.map((cat) => {
              const campaign = campaignByCategory[cat];
              if (!campaign) {
                return (
                  <div
                    key={cat}
                    className="flex min-h-[200px] items-center justify-center rounded-3xl border border-white/[0.05] bg-[#18181B]/60 p-6 text-center"
                  >
                    <p className="text-sm text-zinc-600">
                      No {categoryLabel(cat)} campaign active
                    </p>
                  </div>
                );
              }
              return (
                <CampaignKitCard
                  key={campaign.id}
                  campaign={campaign}
                  offerLabel={resolveOfferLabel(campaign)}
                  streamKey={resolveStreamKey(campaign)}
                  resolvedImageUrl={imageUrl(campaign.image_path)}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* ── Content Templates ───────────────────────────────────────────── */}
      <div className="mt-10">
        <div className="flex items-center gap-2">
          <Layers size={15} className="text-[#D4AF37]" />
          <SectionLabel>Content Templates</SectionLabel>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CONTENT_TEMPLATES.map(({ icon, label, desc }) => (
            <div
              key={label}
              className="rounded-3xl border border-[#D4AF37]/15 bg-[#18181B]/95 p-5 transition hover:border-[#D4AF37]/30"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="rounded-2xl bg-[#D4AF37]/10 p-3 text-[#D4AF37]">
                  {icon}
                </div>
                <span className="shrink-0 rounded-full border border-[#D4AF37]/25 bg-[#D4AF37]/10 px-2.5 py-1 text-xs font-black uppercase tracking-wide text-[#D4AF37]/70">
                  Ready for buildout
                </span>
              </div>

              <h3 className="mt-4 text-base font-black text-[#FAFAFA]">{label}</h3>
              <p className="mt-1.5 text-sm leading-6 text-zinc-500">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Distribution Channels ───────────────────────────────────────── */}
      <div className="mt-10">
        <div className="flex items-center gap-2">
          <Share2 size={15} className="text-[#D4AF37]" />
          <SectionLabel>Distribution Channels</SectionLabel>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {DISTRIBUTION_CHANNELS.map(({ icon, label, desc, status }) => (
            <div
              key={label}
              className="rounded-3xl border border-[#D4AF37]/15 bg-[#18181B]/95 p-5"
            >
              <div className="flex items-center justify-between">
                <div className="rounded-2xl bg-[#D4AF37]/10 p-2.5 text-[#D4AF37]">
                  {icon}
                </div>
                <div
                  className={`h-2 w-2 rounded-full ${status === "active" ? "bg-emerald-400" : "bg-zinc-700"}`}
                />
              </div>

              <h3 className="mt-4 text-sm font-black text-[#FAFAFA]">{label}</h3>
              <p className="mt-1 text-xs leading-5 text-zinc-600">{desc}</p>

              {status === "coming" && (
                <p className="mt-3 text-xs font-bold uppercase tracking-wide text-zinc-700">
                  Coming soon
                </p>
              )}
              {status === "active" && (
                <p className="mt-3 text-xs font-bold uppercase tracking-wide text-emerald-500">
                  Active
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ── Campaign Copy Preview ────────────────────────────────────────── */}
      <div className="mt-10">
        <div className="flex items-center gap-2">
          <LayoutTemplate size={15} className="text-[#D4AF37]" />
          <SectionLabel>Campaign Copy Preview</SectionLabel>
          <span className="ml-auto text-xs text-zinc-600">
            Sample — niche-agnostic
          </span>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {COPY_EXAMPLES.map(({ icon, type, content, note }) => (
            <div
              key={type}
              className="rounded-3xl border border-[#D4AF37]/15 bg-[#18181B]/95 p-6"
            >
              <div className="flex items-center gap-2">
                <span className="text-[#D4AF37]">{icon}</span>
                <p className="text-xs font-black uppercase tracking-[0.2em] text-zinc-400">
                  {type}
                </p>
              </div>

              <p className="mt-4 leading-7 text-zinc-200">{content}</p>

              <p className="mt-3 text-xs text-zinc-600">{note}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="text-sm font-black uppercase tracking-[0.2em] text-zinc-300">
      {children}
    </p>
  );
}
