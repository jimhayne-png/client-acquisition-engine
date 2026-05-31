"use server";

import { revalidatePath } from "next/cache";

import { supabaseAdmin } from "@/lib/supabase/server";

export type StreamOfferPayload = {
  businessId: string;
  streamKey: "holiday" | "evergreen" | "appreciation";
  offerKey: string;
};

export async function updateStreamOfferKey({
  businessId,
  streamKey,
  offerKey,
}: StreamOfferPayload) {
  if (!businessId) {
    return { success: false, message: "Missing business id." };
  }

  const { data: existing } = await supabaseAdmin
    .from("business_offer_settings")
    .select("holiday_offer_key, evergreen_offer_key, appreciation_offer_key")
    .eq("business_id", businessId)
    .maybeSingle();

  const { error } = await supabaseAdmin
    .from("business_offer_settings")
    .upsert(
      {
        business_id: businessId,
        holiday_offer_key:
          streamKey === "holiday"
            ? offerKey
            : (existing?.holiday_offer_key ?? "percent_10"),
        evergreen_offer_key:
          streamKey === "evergreen"
            ? offerKey
            : (existing?.evergreen_offer_key ?? "dollars_10"),
        appreciation_offer_key:
          streamKey === "appreciation"
            ? offerKey
            : (existing?.appreciation_offer_key ?? "percent_10"),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "business_id" },
    );

  if (error) {
    console.error("Failed to update stream offer key:", error);
    return { success: false, message: error.message };
  }

  revalidatePath("/dashboard/campaigns");
  revalidatePath("/dashboard");

  return { success: true, message: "Saved." };
}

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