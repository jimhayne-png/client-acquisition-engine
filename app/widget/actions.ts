"use server";

import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase/server";
import { OFFER_LABELS } from "@/lib/promotions/offer-options";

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

  // Insert lead and capture the new row's ID for the notification log
  const { data: newLead, error } = await supabaseAdmin
    .from("ncae_leads")
    .insert({
      business_id: businessId,
      customer_name: customerName.trim(),
      email: email.trim() || null,
      phone: phone.trim() || null,
      source,
      campaign_slug: campaignSlug || null,
      offer_key: offerKey || null,
      status: "new",
      notes: `Contact via: ${contactMethod}`,
    })
    .select("id")
    .single();

  if (error || !newLead) {
    console.error("[submitLead] Supabase error:", {
      code: error?.code,
      message: error?.message,
      details: error?.details,
    });
    return { success: false, message: error?.message ?? "Insert failed." };
  }

  // Create notification log row (non-blocking — failure here does not fail the submission)
  try {
    // Attempt to read business contact email; column may not yet exist — graceful fallback
    const { data: bizData } = await supabaseAdmin
      .from("businesses")
      .select("email")
      .eq("id", businessId)
      .maybeSingle();

    const recipientEmail =
      bizData && "email" in (bizData as object)
        ? ((bizData as Record<string, unknown>).email as string | null) ?? null
        : null;

    const offerLabel = OFFER_LABELS[offerKey] ?? offerKey ?? "—";

    const message = [
      "New lead received",
      "",
      `Name: ${customerName.trim()}`,
      `Email: ${email.trim() || "Not provided"}`,
      `Phone: ${phone.trim() || "Not provided"}`,
      `Source: ${source}`,
      `Offer: ${offerLabel}`,
      `Preferred contact: ${contactMethod}`,
    ].join("\n");

    const { error: notifError } = await supabaseAdmin
      .from("ncae_lead_notifications")
      .insert({
        lead_id: newLead.id,
        business_id: businessId,
        notification_type: "email",
        recipient_email: recipientEmail,
        subject: "New Lead Received",
        message,
        status: "pending",
      });

    if (notifError) {
      console.error("[submitLead] notification log error:", {
        code: notifError.code,
        message: notifError.message,
      });
    }
  } catch (notifErr) {
    console.error("[submitLead] notification block threw:", notifErr);
  }

  revalidatePath("/dashboard/leads");
  return { success: true };
}
