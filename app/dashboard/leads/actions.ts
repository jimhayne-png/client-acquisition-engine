"use server";

import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase/server";

const ALLOWED_STATUSES = ["new", "contacted", "booked", "lost"] as const;
export type LeadStatus = (typeof ALLOWED_STATUSES)[number];

export async function updateLeadStatus(leadId: string, status: LeadStatus) {
  if (!leadId) {
    return { success: false, message: "Missing lead ID." };
  }

  if (!ALLOWED_STATUSES.includes(status)) {
    return { success: false, message: "Invalid status." };
  }

  const { error } = await supabaseAdmin
    .from("ncae_leads")
    .update({ status })
    .eq("id", leadId);

  if (error) {
    console.error("[updateLeadStatus] error:", {
      code: error.code,
      message: error.message,
    });
    return { success: false, message: error.message };
  }

  revalidatePath("/dashboard/leads");
  return { success: true };
}
