"use server";

import { revalidatePath } from "next/cache";

import { supabaseAdmin } from "@/lib/supabase/server";

export type OfferSettingsPayload = {
  businessId: string;
  holidayOfferKey: string;
  evergreenOfferKey: string;
  appreciationOfferKey: string;
};

export async function saveBusinessOfferSettings({
  businessId,
  holidayOfferKey,
  evergreenOfferKey,
  appreciationOfferKey,
}: OfferSettingsPayload) {
  if (!businessId) {
    return {
      success: false,
      message: "Missing business id.",
    };
  }

  const { error } = await supabaseAdmin
    .from("business_offer_settings")
    .upsert(
      {
        business_id: businessId,
        holiday_offer_key: holidayOfferKey,
        evergreen_offer_key: evergreenOfferKey,
        appreciation_offer_key: appreciationOfferKey,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: "business_id",
      },
    );

  if (error) {
    console.error("Failed to save business offer settings:", error);

    return {
      success: false,
      message: error.message,
    };
  }

  revalidatePath("/dashboard");

  return {
    success: true,
    message: "Offer settings saved.",
  };
}