"use server";

import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase/server";

export type SubmitLeadPayload = {
  businessId: string;
  customerName: string;
  email: string;
  phone: string;
  contactMethod: string;
  source: string;
  campaignSlug: string;
  offerKey: string;
};

export async function submitLead(payload: SubmitLeadPayload) {
  const {
    businessId,
    customerName,
    email,
    phone,
    contactMethod,
    source,
    campaignSlug,
    offerKey,
  } = payload;

  if (!businessId || !customerName.trim()) {
    return { success: false, message: "Name is required." };
  }

  const { error } = await supabaseAdmin.from("ncae_leads").insert({
    business_id: businessId,
    customer_name: customerName.trim(),
    email: email.trim() || null,
    phone: phone.trim() || null,
    source,
    campaign_slug: campaignSlug || null,
    offer_key: offerKey || null,
    status: "new",
    notes: `Contact via: ${contactMethod}`,
  });

  if (error) {
    console.error("[submitLead] Supabase error:", {
      code: error.code,
      message: error.message,
      details: error.details,
    });
    return { success: false, message: error.message };
  }

  revalidatePath("/dashboard/leads");
  return { success: true };
}
