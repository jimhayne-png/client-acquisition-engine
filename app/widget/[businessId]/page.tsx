import { PromotionWidget } from "@/components/promotions/promotion-widget";
import { resolveWidgetPromotions } from "@/lib/promotions/resolve-promotions";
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

type BusinessOfferSettingsRecord = {
  business_id: string;
  holiday_offer_key: string | null;
  evergreen_offer_key: string | null;
  appreciation_offer_key: string | null;
};

async function getBusiness(
  businessId: string,
): Promise<BusinessRecord | null> {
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
): Promise<BusinessOfferSettingsRecord | null> {
  const { data, error } = await supabaseAdmin
    .from("business_offer_settings")
    .select(
      "business_id, holiday_offer_key, evergreen_offer_key, appreciation_offer_key",
    )
    .eq("business_id", businessId)
    .maybeSingle();

  if (error) {
    console.warn("Business offer settings unavailable for widget.");
    return null;
  }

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
            Client Acquisition Engine
          </p>

          <h1 className="mt-4 text-3xl font-black">
            Promotion widget unavailable
          </h1>

          <p className="mt-3 text-sm leading-6 text-zinc-400">
            This business widget is not currently active.
          </p>
        </div>
      </main>
    );
  }

  const offerSettings = await getBusinessOfferSettings(business.id);

  const holidayOfferKey = offerSettings?.holiday_offer_key ?? "percent_10";
  const evergreenOfferKey = offerSettings?.evergreen_offer_key ?? "dollars_10";
  const appreciationOfferKey =
    offerSettings?.appreciation_offer_key ?? "percent_10";

  const promotions = resolveWidgetPromotions({
    timezone: business.timezone ?? "America/Los_Angeles",
    holidayOfferKey,
    evergreenOfferKey,
    appreciationOfferKey,
  });

  return (
    <main className="min-h-screen bg-black p-4 text-white sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <PromotionWidget
          businessName={business.business_name}
          promotions={promotions}
        />
      </div>
    </main>
  );
}