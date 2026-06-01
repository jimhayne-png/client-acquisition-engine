import { WidgetWithLeadCapture } from "@/components/promotions/widget-with-lead-capture";
import { resolveWidgetPromotions } from "@/lib/promotions/resolve-promotions";
import { OFFER_LABELS } from "@/lib/promotions/offer-options";
import { supabaseAdmin } from "@/lib/supabase/server";

type WidgetPageProps = {
  params: Promise<{
    businessId: string;
  }>;
};

type BusinessRecord = {
  id: string;
  business_name: string;
  timezone: string;
  status: string;
};

type StreamOfferRow = {
  stream_key: string;
  offer_key: string;
};

type CampaignRow = {
  category: string;
  slug: string;
  image_path: string;
};

const BUCKET = "campaign-images";

const STREAM_DEFAULTS: Record<string, string> = {
  holiday: "percent_10",
  evergreen: "dollars_10",
  appreciation: "percent_10",
  early_bird: "percent_10",
};

function isEarlyBirdSlug(slug: string): boolean {
  return slug.startsWith("early_bird") || slug.startsWith("early-bird");
}

async function getBusiness(businessId: string): Promise<BusinessRecord | null> {
  const { data, error } = await supabaseAdmin
    .from("businesses")
    .select("id, business_name, timezone, status")
    .eq("id", businessId)
    .maybeSingle();

  if (error) {
    console.warn("Business unavailable for widget.");
    return null;
  }

  return data;
}

async function getBusinessOfferSettings(
  businessId: string,
): Promise<StreamOfferRow[]> {
  const { data, error } = await supabaseAdmin
    .from("business_offer_settings")
    .select("stream_key, offer_key")
    .eq("business_id", businessId);

  if (error || !data) return [];
  return data;
}

async function getSelectedCampaigns(): Promise<CampaignRow[]> {
  const { data, error } = await supabaseAdmin
    .from("ncae_selected_campaigns_today")
    .select("category, slug, image_path");

  if (error || !data) return [];
  return data;
}

export default async function BusinessWidgetPage({ params }: WidgetPageProps) {
  const { businessId } = await params;

  const business = await getBusiness(businessId);

  if (!business || business.status !== "active") {
    return (
      <main className="min-h-screen bg-black p-6 text-white">
        <div className="mx-auto max-w-3xl rounded-3xl border border-white/10 bg-zinc-950 p-8">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-yellow-400">
            Current Specials
          </p>

          <h1 className="mt-4 text-3xl font-black">
            Offers currently unavailable
          </h1>

          <p className="mt-3 text-sm leading-6 text-zinc-400">
            Check back soon for featured offers and seasonal specials.
          </p>
        </div>
      </main>
    );
  }

  const [offerSettingsRows, campaigns] = await Promise.all([
    getBusinessOfferSettings(business.id),
    getSelectedCampaigns(),
  ]);

  function offerKeyForStream(streamKey: string): string {
    return (
      offerSettingsRows.find((s) => s.stream_key === streamKey)?.offer_key ??
      STREAM_DEFAULTS[streamKey] ??
      "percent_10"
    );
  }

  // Detect if the selected evergreen campaign is Early Bird,
  // and route to early_bird offer setting instead of evergreen.
  const evergreenCampaign = campaigns.find((c) => c.category === "evergreen");
  const evergreenStreamKey =
    evergreenCampaign && isEarlyBirdSlug(evergreenCampaign.slug)
      ? "early_bird"
      : "evergreen";

  const holidayOfferKey = offerKeyForStream("holiday");
  const evergreenOfferKey = offerKeyForStream(evergreenStreamKey);
  const appreciationOfferKey = offerKeyForStream("appreciation");

  const promotions = resolveWidgetPromotions({
    timezone: business.timezone ?? "America/Los_Angeles",
    holidayOfferKey,
    evergreenOfferKey,
    appreciationOfferKey,
  });

  function campaignImageUrl(imagePath: string): string {
    return supabaseAdmin.storage
      .from(BUCKET)
      .getPublicUrl(imagePath).data.publicUrl;
  }

  function findCampaignImageUrl(category: string): string | undefined {
    const campaign = campaigns.find((c) => c.category === category);
    return campaign ? campaignImageUrl(campaign.image_path) : undefined;
  }

  const finalPromotions = {
    holiday: {
      ...promotions.holiday,
      imageUrl: findCampaignImageUrl("holiday") ?? promotions.holiday.imageUrl,
      offer: OFFER_LABELS[holidayOfferKey] ?? "Special Offer",
    },
    evergreen: {
      ...promotions.evergreen,
      imageUrl:
        findCampaignImageUrl("evergreen") ?? promotions.evergreen.imageUrl,
      offer: OFFER_LABELS[evergreenOfferKey] ?? "Special Offer",
    },
    appreciation: {
      ...promotions.appreciation,
      imageUrl:
        findCampaignImageUrl("appreciation") ?? promotions.appreciation.imageUrl,
      offer: OFFER_LABELS[appreciationOfferKey] ?? "Special Offer",
    },
  };

  return (
    <main className="min-h-screen bg-black p-4 text-white sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <WidgetWithLeadCapture
          businessName={business.business_name}
          businessId={business.id}
          promotions={finalPromotions}
          leadCapture={{
            holiday: {
              source: "Holiday Offer",
              offerLabel: finalPromotions.holiday.offer,
              offerKey: holidayOfferKey,
              campaignSlug:
                campaigns.find((c) => c.category === "holiday")?.slug ?? "",
            },
            evergreen: {
              source:
                evergreenCampaign && isEarlyBirdSlug(evergreenCampaign.slug)
                  ? "Early Bird Offer"
                  : "Evergreen Offer",
              offerLabel: finalPromotions.evergreen.offer,
              offerKey: evergreenOfferKey,
              campaignSlug: evergreenCampaign?.slug ?? "",
            },
            appreciation: {
              source: "Appreciation Offer",
              offerLabel: finalPromotions.appreciation.offer,
              offerKey: appreciationOfferKey,
              campaignSlug:
                campaigns.find((c) => c.category === "appreciation")?.slug ??
                "",
            },
          }}
        />
      </div>
    </main>
  );
}
