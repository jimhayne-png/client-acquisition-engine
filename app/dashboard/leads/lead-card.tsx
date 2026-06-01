"use client";

import { useState, useTransition } from "react";
import { ChevronRight, Mail, MessageSquare, Phone } from "lucide-react";
import { updateLeadStatus } from "./actions";
import type { LeadStatus } from "./actions";
import { LeadDetailModal } from "./lead-detail-modal";

export type { LeadStatus };

export type Lead = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  source: string;
  offer: string;
  campaignSlug: string | null;
  contact: "Phone" | "Email" | "Text";
  date: string;
  status: LeadStatus;
  notes: string | null;
};

type StatusAction = {
  label: string;
  targetStatus: LeadStatus;
  variant: "primary" | "secondary" | "danger";
};

function getStatusActions(status: LeadStatus): StatusAction[] {
  switch (status) {
    case "new":
      return [
        { label: "Mark Contacted", targetStatus: "contacted", variant: "primary"   },
        { label: "Mark Lost",      targetStatus: "lost",      variant: "danger"    },
      ];
    case "contacted":
      return [
        { label: "Mark Booked",  targetStatus: "booked",    variant: "primary"   },
        { label: "Move to New",  targetStatus: "new",       variant: "secondary" },
        { label: "Mark Lost",    targetStatus: "lost",      variant: "danger"    },
      ];
    case "booked":
      return [
        { label: "Move to New", targetStatus: "new",  variant: "secondary" },
        { label: "Mark Lost",   targetStatus: "lost", variant: "danger"    },
      ];
    case "lost":
      return [
        { label: "Re-engage", targetStatus: "new", variant: "secondary" },
      ];
  }
}

function actionButtonClass(variant: "primary" | "secondary" | "danger"): string {
  switch (variant) {
    case "primary":
      return "rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-2.5 py-1 text-xs font-bold text-[#FACC15] transition hover:bg-[#D4AF37]/20 disabled:cursor-not-allowed disabled:opacity-40";
    case "secondary":
      return "rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-semibold text-zinc-400 transition hover:border-white/20 hover:text-zinc-200 disabled:cursor-not-allowed disabled:opacity-40";
    case "danger":
      return "rounded-full border border-red-500/20 bg-red-500/10 px-2.5 py-1 text-xs font-semibold text-red-400 transition hover:bg-red-500/15 disabled:cursor-not-allowed disabled:opacity-40";
  }
}

export function sourceBadgeClass(source: string): string {
  switch (source) {
    case "Holiday Offer":
      return "bg-[#D4AF37]/15 text-[#FACC15] border-[#D4AF37]/30";
    case "Evergreen Offer":
      return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
    case "Appreciation Offer":
      return "bg-violet-500/15 text-violet-400 border-violet-500/30";
    case "Early Bird Offer":
      return "bg-sky-500/15 text-sky-400 border-sky-500/30";
    default:
      return "bg-zinc-500/15 text-zinc-400 border-zinc-500/30";
  }
}

function ContactIcon({ method }: { method: string }) {
  if (method === "Phone")
    return <Phone size={11} className="shrink-0 text-zinc-500" />;
  if (method === "Email")
    return <Mail size={11} className="shrink-0 text-zinc-500" />;
  return <MessageSquare size={11} className="shrink-0 text-zinc-500" />;
}

export function LeadCard({ lead }: { lead: Lead }) {
  const [detailOpen, setDetailOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [errorMsg, setErrorMsg]     = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleStatusUpdate(targetStatus: LeadStatus) {
    setSaveStatus("saving");
    setErrorMsg(null);

    startTransition(async () => {
      const result = await updateLeadStatus(lead.id, targetStatus);
      if (result.success) {
        setSaveStatus("saved");
        setTimeout(() => setSaveStatus("idle"), 1500);
      } else {
        setSaveStatus("error");
        setErrorMsg(result.message ?? "Update failed.");
      }
    });
  }

  const actions = getStatusActions(lead.status);

  return (
    <>
      <div className="rounded-2xl border border-white/[0.06] bg-black/40 p-4 transition hover:border-[#D4AF37]/20">
        {/* Name + date */}
        <div className="flex items-start justify-between gap-2">
          <p className="font-black leading-tight text-[#FAFAFA]">{lead.name}</p>
          <span className="shrink-0 text-xs text-zinc-600">{lead.date}</span>
        </div>

        {/* Source badge */}
        <div className="mt-2.5">
          <span
            className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold ${sourceBadgeClass(lead.source)}`}
          >
            {lead.source}
          </span>
        </div>

        {/* Offer */}
        <p className="mt-2.5 text-xs leading-5 text-zinc-400">
          <span className="font-semibold text-zinc-500">Offer: </span>
          {lead.offer}
        </p>

        {/* Contact method */}
        <div className="mt-3 flex items-center gap-1.5">
          <ContactIcon method={lead.contact} />
          <span className="text-xs text-zinc-500">{lead.contact}</span>
        </div>

        {/* View Details */}
        <button
          type="button"
          onClick={() => setDetailOpen(true)}
          className="mt-3 flex items-center gap-1 text-xs font-semibold text-zinc-500 transition hover:text-[#D4AF37]"
        >
          View Details
          <ChevronRight size={12} />
        </button>

        {/* Status actions */}
        <div className="mt-3.5 border-t border-white/[0.05] pt-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {actions.map((action) => (
                <button
                  key={action.targetStatus}
                  type="button"
                  disabled={isPending}
                  onClick={() => handleStatusUpdate(action.targetStatus)}
                  className={actionButtonClass(action.variant)}
                >
                  {action.label}
                </button>
              ))}
            </div>

            <div className="shrink-0 text-right">
              {(saveStatus === "saving" || isPending) && (
                <span className="text-xs text-zinc-500">Saving...</span>
              )}
              {saveStatus === "saved" && !isPending && (
                <span className="text-xs font-bold text-[#D4AF37]">Updated</span>
              )}
              {saveStatus === "error" && !isPending && (
                <span
                  className="text-xs font-semibold text-red-400"
                  title={errorMsg ?? "Update failed"}
                >
                  Failed
                </span>
              )}
            </div>
          </div>

          {saveStatus === "error" && errorMsg && (
            <p className="mt-1.5 text-xs leading-5 text-red-400">{errorMsg}</p>
          )}
        </div>
      </div>

      <LeadDetailModal
        lead={lead}
        isOpen={detailOpen}
        onClose={() => setDetailOpen(false)}
      />
    </>
  );
}
