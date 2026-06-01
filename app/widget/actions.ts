"use server";

import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase/server";
import { OFFER_LABELS } from "@/lib/promotions/offer-options";

export type SubmitLeadPayload = {
  businessId: string;
  customerName: string;
  email: string;
  phone: string;
  birthdayMonth?: number | null;
  birthdayDay?: number | null;
  birthdayClubOptIn?: boolean | null;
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
    birthdayMonth,
    birthdayDay,
    birthdayClubOptIn,
    source,
    campaignSlug,
    offerKey,
  } = payload;

  if (!businessId || !customerName.trim()) {
    return { success: false, message: "Name is required." };
  }

  const normEmail = normalizeEmail(email);
  const normPhone = normalizePhone(phone ?? "");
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

  const basePayload: Record<string, unknown> = {
    business_id: businessId,
    customer_name: customerName.trim(),
    email: email.trim() || null,
    phone: phone?.trim() || null,
    source,
    campaign_slug: campaignSlug || null,
    offer_key: offerKey || null,
    status: "new",
    notes: "Offer requested by email",
  };

  // Include birthday fields if provided — gracefully omit if columns don't exist yet
  if (birthdayMonth != null) basePayload.birthday_month = birthdayMonth;
  if (birthdayDay != null)   basePayload.birthday_day   = birthdayDay;
  if (birthdayClubOptIn != null) basePayload.birthday_club_opt_in = birthdayClubOptIn;

  let { data: newLead, error } = await supabaseAdmin
    .from("ncae_leads")
    .insert(basePayload)
    .select("id")
    .single();

  // Postgres 42703 = column does not exist → retry without birthday fields
  if (error?.code === "42703") {
    delete basePayload.birthday_month;
    delete basePayload.birthday_day;
    delete basePayload.birthday_club_opt_in;
    ({ data: newLead, error } = await supabaseAdmin
      .from("ncae_leads")
      .insert(basePayload)
      .select("id")
      .single());
  }

  if (error || !newLead) {
    console.error("[submitLead] Supabase error:", {
      code: error?.code,
      message: error?.message,
      details: error?.details,
    });
    return { success: false, message: error?.message ?? "Insert failed." };
  }

  // ── Notification logs (non-blocking) ─────────────────────────────────────

  try {
    const offerLabel = OFFER_LABELS[offerKey] ?? offerKey ?? "—";

    // Fetch business profile and campaign in parallel
    const [bizResult, campaignResult] = await Promise.all([
      supabaseAdmin
        .from("businesses")
        .select("email, business_name, phone, website_url")
        .eq("id", businessId)
        .maybeSingle(),
      supabaseAdmin
        .from("ncae_campaigns")
        .select("title, image_path")
        .eq("slug", campaignSlug)
        .maybeSingle(),
    ]);

    const biz = (bizResult.data ?? {}) as Record<string, unknown>;
    const campaign = (campaignResult.data ?? {}) as Record<string, unknown>;

    const businessEmail = (biz.email as string | null) ?? null;
    const businessName  = (biz.business_name as string | null) ?? null;
    const businessPhone = (biz.phone as string | null) ?? null;
    const businessWebsite = (biz.website_url as string | null) ?? null;

    const campaignTitle     = (campaign.title as string | null) ?? null;
    const campaignImagePath = (campaign.image_path as string | null) ?? null;
    const campaignImageUrl  = campaignImagePath
      ? supabaseAdmin.storage.from("campaign-images").getPublicUrl(campaignImagePath).data.publicUrl
      : null;

    // A. Business notification
    const businessMessage = [
      "New lead received",
      "",
      `Name: ${customerName.trim()}`,
      `Email: ${email.trim() || "Not provided"}`,
      `Phone: ${phone?.trim() || "Not provided"}`,
      `Source: ${source}`,
      `Offer: ${offerLabel}`,
    ].join("\n");

    const { error: bizNotifError } = await supabaseAdmin
      .from("ncae_lead_notifications")
      .insert({
        lead_id: newLead.id,
        business_id: businessId,
        notification_type: "business_notification_email",
        recipient_email: businessEmail,
        subject: "New Lead Received",
        message: businessMessage,
        status: "pending",
      });

    if (bizNotifError) {
      console.error("[submitLead] business notification error:", {
        code: bizNotifError.code,
        message: bizNotifError.message,
      });
    }

    // B. Customer offer email
    const contactLines: string[] = [];
    if (businessPhone)   contactLines.push(`Phone: ${businessPhone}`);
    if (businessEmail)   contactLines.push(`Email: ${businessEmail}`);
    if (businessWebsite) contactLines.push(`Website: ${businessWebsite}`);

    const customerMessage = [
      `Hi ${customerName.trim()},`,
      "",
      `Here are the details for your ${campaignTitle ?? source} offer:`,
      "",
      `Offer: ${offerLabel}`,
      campaignTitle    ? `Campaign: ${campaignTitle}`    : null,
      campaignImageUrl ? `Image URL: ${campaignImageUrl}` : null,
      campaignImagePath ? `Image path: ${campaignImagePath}` : null,
      "",
      "Mention this offer when contacting us.",
      "Valid for a limited time.",
      ...(contactLines.length > 0 ? ["", "Contact us:", ...contactLines] : []),
    ]
      .filter((line) => line !== null)
      .join("\n");

    const { error: custNotifError } = await supabaseAdmin
      .from("ncae_lead_notifications")
      .insert({
        lead_id: newLead.id,
        business_id: businessId,
        notification_type: "customer_offer_email",
        recipient_email: email.trim() || null,
        subject: `Your ${campaignTitle ?? source} Offer`,
        message: customerMessage,
        status: "pending",
      });

    if (custNotifError) {
      console.error("[submitLead] customer notification error:", {
        code: custNotifError.code,
        message: custNotifError.message,
      });
    }
  } catch (notifErr) {
    console.error("[submitLead] notification block threw:", notifErr);
  }

  revalidatePath("/dashboard/leads");
  return { success: true };
}
