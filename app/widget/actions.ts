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

// ── Identity normalizers ──────────────────────────────────────────────────────

function normalizeEmail(v: string): string {
  return v.toLowerCase().trim();
}

function normalizePhone(v: string): string {
  return v.replace(/[\s\-\(\)\+\.]/g, "");
}

// ── Campaign type detection ───────────────────────────────────────────────────

type CampaignType = "holiday" | "appreciation" | "early_bird" | "evergreen";

function detectCampaignType(source: string): CampaignType {
  if (source === "Holiday Offer") return "holiday";
  if (source === "Appreciation Offer") return "appreciation";
  if (source === "Early Bird Offer") return "early_bird";
  return "evergreen";
}

// ── Once-per-campaign duplicate check (holiday + appreciation) ───────────────

async function isOncePerCampaignDuplicate(
  businessId: string,
  campaignSlug: string,
  normEmail: string,
  normPhone: string,
): Promise<boolean> {
  if (!normEmail && !normPhone) return false;

  const { data } = await supabaseAdmin
    .from("ncae_leads")
    .select("email, phone")
    .eq("business_id", businessId)
    .eq("campaign_slug", campaignSlug)
    .limit(200);

  return (data ?? []).some((row) => {
    const re = normalizeEmail(row.email ?? "");
    const rp = normalizePhone(row.phone ?? "");
    return (
      (normEmail && re && re === normEmail) ||
      (normPhone && rp && rp === normPhone)
    );
  });
}

// ── Early Bird limit helpers ──────────────────────────────────────────────────

async function getEarlyBirdUsageLimit(businessId: string): Promise<string> {
  const { data, error } = await supabaseAdmin
    .from("ncae_business_campaign_settings")
    .select("setting_value")
    .eq("business_id", businessId)
    .eq("setting_key", "early_bird_usage_limit")
    .maybeSingle();

  if (error) return "unlimited"; // table may not exist yet
  return data?.setting_value ?? "unlimited";
}

function getEarlyBirdCutoff(limit: string): Date | null {
  const now = new Date();
  switch (limit) {
    case "once_per_day": {
      const d = new Date(now);
      d.setDate(d.getDate() - 1);
      return d;
    }
    case "once_per_week": {
      const d = new Date(now);
      d.setDate(d.getDate() - 7);
      return d;
    }
    case "once_per_2_weeks": {
      const d = new Date(now);
      d.setDate(d.getDate() - 14);
      return d;
    }
    case "once_per_month": {
      const d = new Date(now);
      d.setDate(d.getDate() - 30);
      return d;
    }
    default:
      return null; // unlimited → no blocking
  }
}

async function isEarlyBirdDuplicate(
  businessId: string,
  normEmail: string,
  normPhone: string,
  cutoff: Date,
): Promise<boolean> {
  if (!normEmail && !normPhone) return false;

  const { data } = await supabaseAdmin
    .from("ncae_leads")
    .select("email, phone")
    .eq("business_id", businessId)
    .eq("source", "Early Bird Offer")
    .gte("created_at", cutoff.toISOString())
    .limit(200);

  return (data ?? []).some((row) => {
    const re = normalizeEmail(row.email ?? "");
    const rp = normalizePhone(row.phone ?? "");
    return (
      (normEmail && re && re === normEmail) ||
      (normPhone && rp && rp === normPhone)
    );
  });
}

// ── Main action ───────────────────────────────────────────────────────────────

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

  const normEmail = normalizeEmail(email);
  const normPhone = normalizePhone(phone);
  const campaignType = detectCampaignType(source);

  // ── Usage-limit checks ────────────────────────────────────────────────────

  if (campaignType === "holiday") {
    const duplicate = await isOncePerCampaignDuplicate(
      businessId,
      campaignSlug,
      normEmail,
      normPhone,
    );
    if (duplicate) {
      return {
        success: false,
        message: "You have already claimed this holiday offer.",
      };
    }
  }

  if (campaignType === "appreciation") {
    const duplicate = await isOncePerCampaignDuplicate(
      businessId,
      campaignSlug,
      normEmail,
      normPhone,
    );
    if (duplicate) {
      return {
        success: false,
        message: "You have already claimed this appreciation offer.",
      };
    }
  }

  if (campaignType === "early_bird") {
    const limit = await getEarlyBirdUsageLimit(businessId);
    const cutoff = getEarlyBirdCutoff(limit);

    if (cutoff) {
      const duplicate = await isEarlyBirdDuplicate(
        businessId,
        normEmail,
        normPhone,
        cutoff,
      );
      if (duplicate) {
        return {
          success: false,
          message:
            "You have already claimed this Early Bird offer for the selected period.",
        };
      }
    }
    // limit === "unlimited" → cutoff is null → no check
  }

  // evergreen → no blocking

  // ── Insert lead ───────────────────────────────────────────────────────────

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

  // ── Notification log (non-blocking) ──────────────────────────────────────

  try {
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
