"use server";

import { revalidatePath } from "next/cache";

import { supabaseAdmin } from "@/lib/supabase/server";

export type StreamOfferPayload = {
  businessId: string;
  streamKey: "holiday" | "evergreen" | "appreciation" | "early_bird" | "birthday";
  offerKey: string;
};

export async function updateStreamOfferKey({
  businessId,
  streamKey,
  offerKey,
}: StreamOfferPayload) {
  if (!businessId) {
    console.error("[updateStreamOfferKey] called with null businessId");
    return { success: false, message: "Missing business id." };
  }

  console.log("[updateStreamOfferKey] received:", { businessId, streamKey, offerKey });

  const payload = {
    business_id: businessId,
    stream_key: streamKey,
    offer_key: offerKey,
    active: true,
  };

  console.log("[updateStreamOfferKey] upsert payload:", JSON.stringify(payload));
  console.log("[updateStreamOfferKey] onConflict: business_id,stream_key");

  const { error } = await supabaseAdmin
    .from("business_offer_settings")
    .upsert(payload, { onConflict: "business_id,stream_key" });

  if (error) {
    console.error("[updateStreamOfferKey] SUPABASE ERROR:", {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });
    return {
      success: false,
      message: `[${error.code}] ${error.message}${error.hint ? ` — hint: ${error.hint}` : ""}${error.details ? ` — details: ${error.details}` : ""}`,
    };
  }

  console.log("[updateStreamOfferKey] success:", { businessId, streamKey, offerKey });

  revalidatePath("/dashboard/campaigns");
  revalidatePath("/dashboard");

  return { success: true, message: "Saved." };
}

// ── Early Bird usage limit ────────────────────────────────────────────────────

export async function updateEarlyBirdUsageLimit({
  businessId,
  settingValue,
}: {
  businessId: string;
  settingValue: string;
}): Promise<{ success: boolean; message?: string }> {
  if (!businessId) {
    return { success: false, message: "Missing business id." };
  }

  const { error } = await supabaseAdmin
    .from("ncae_business_campaign_settings")
    .upsert(
      {
        business_id: businessId,
        setting_key: "early_bird_usage_limit",
        setting_value: settingValue,
      },
      { onConflict: "business_id,setting_key" },
    );

  if (error) {
    console.error("[updateEarlyBirdUsageLimit] error:", error.message);
    return { success: false, message: error.message };
  }

  revalidatePath("/dashboard/campaigns");
  revalidatePath("/dashboard/settings");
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
