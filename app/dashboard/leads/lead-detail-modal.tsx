"use client";

import { useEffect, useState, useTransition } from "react";
import { X } from "lucide-react";
import { updateLeadStatus } from "./actions";
import type { Lead, LeadStatus } from "./lead-card";

type LeadDetailModalProps = {
  lead: Lead;
  isOpen: boolean;
  onClose: () => void;
};

const ALL_ACTIONS: {
  label: string;
  targetStatus: LeadStatus;
  variant: "gold" | "emerald" | "red" | "zinc";
}[] = [
  { label: "Mark Contacted", targetStatus: "contacted", variant: "gold"    },
  { label: "Mark Booked",    targetStatus: "booked",    variant: "emerald" },
  { label: "Mark Lost",      targetStatus: "lost",      variant: "red"     },
  { label: "Move to New",    targetStatus: "new",       variant: "zinc"    },
];

function modalActionClass(
  variant: "gold" | "emerald" | "red" | "zinc",
  isCurrent: boolean,
  isPending: boolean,
): string {
  if (isCurrent) {
    return "flex-1 cursor-default rounded-2xl border border-white/5 bg-white/[0.03] px-3 py-2.5 text-xs font-semibold text-zinc-600";
  }
  const base = "flex-1 rounded-2xl border px-3 py-2.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-40";
  const disabled = isPending ? " opacity-40 cursor-not-allowed" : "";
  switch (variant) {
    case "gold":
      return `${base} border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#FACC15] hover:bg-[#D4AF37]/20${disabled}`;
    case "emerald":
      return `${base} border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/15${disabled}`;
    case "red":
      return `${base} border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/15${disabled}`;
    case "zinc":
      return `${base} border-white/10 bg-white/[0.04] text-zinc-400 hover:border-white/20 hover:text-zinc-200${disabled}`;
  }
}

function statusBadgeClass(status: LeadStatus): string {
  switch (status) {
    case "new":       return "bg-[#D4AF37]/15 text-[#FACC15] border-[#D4AF37]/30";
    case "contacted": return "bg-amber-500/15 text-amber-300 border-amber-500/30";
    case "booked":    return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
    case "lost":      return "bg-zinc-500/15 text-zinc-400 border-zinc-500/30";
  }
}

function statusLabel(status: LeadStatus): string {
  switch (status) {
    case "new":       return "New";
    case "contacted": return "Contacted";
    case "booked":    return "Booked";
    case "lost":      return "Lost / Not Ready";
  }
}

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500">
        {label}
      </p>
      <div className="mt-1.5 text-sm font-semibold text-zinc-200">{children}</div>
    </div>
  );
}

export function LeadDetailModal({ lead, isOpen, onClose }: LeadDetailModalProps) {
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "error">("idle");
  const [errorMsg, setErrorMsg]     = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Reset feedback when modal opens
  useEffect(() => {
    if (isOpen) {
      setSaveStatus("idle");
      setErrorMsg(null);
    }
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function handleStatusUpdate(targetStatus: LeadStatus) {
    setSaveStatus("saving");
    setErrorMsg(null);

    startTransition(async () => {
      const result = await updateLeadStatus(lead.id, targetStatus);
      if (result.success) {
        onClose(); // page re-renders into new column
      } else {
        setSaveStatus("error");
        setErrorMsg(result.message ?? "Update failed.");
      }
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end bg-black/80 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-white/10 bg-zinc-950 sm:mx-auto sm:max-w-lg sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 rounded-t-3xl border-b border-white/8 bg-zinc-950/95 px-6 py-5 backdrop-blur-sm">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-zinc-500">
              Lead Detail
            </p>
            <h2 className="mt-1 truncate text-xl font-black text-white">
              {lead.name}
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span
              className={`rounded-full border px-3 py-1 text-xs font-black uppercase tracking-wide ${statusBadgeClass(lead.status)}`}
            >
              {statusLabel(lead.status)}
            </span>

            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-1.5 text-zinc-500 transition hover:text-white"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 pb-8 pt-6">
          {/* Contact + Campaign grid */}
          <div className="grid gap-6 sm:grid-cols-2">
            {/* Contact information */}
            <div className="space-y-5">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-[#D4AF37]">
                Contact Information
              </p>

              <DetailRow label="Lead Source">{lead.source}</DetailRow>

              <DetailRow label="Email">
                {lead.email ? (
                  <a
                    href={`mailto:${lead.email}`}
                    className="text-sky-400 underline-offset-2 hover:underline"
                  >
                    {lead.email}
                  </a>
                ) : (
                  <span className="text-zinc-600">Not provided</span>
                )}
              </DetailRow>

              <DetailRow label="Phone">
                {lead.phone ? (
                  <a
                    href={`tel:${lead.phone}`}
                    className="text-sky-400 underline-offset-2 hover:underline"
                  >
                    {lead.phone}
                  </a>
                ) : (
                  <span className="text-zinc-600">Not provided</span>
                )}
              </DetailRow>

              <DetailRow label="Contact Preference">
                {lead.contact}
              </DetailRow>
            </div>

            {/* Campaign details */}
            <div className="space-y-5">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-[#D4AF37]">
                Campaign
              </p>

              <DetailRow label="Selected Offer">
                <span className="font-black text-white">{lead.offer}</span>
              </DetailRow>

              <DetailRow label="Campaign Slug">
                {lead.campaignSlug ? (
                  <span className="font-mono text-xs text-zinc-400">
                    {lead.campaignSlug}
                  </span>
                ) : (
                  <span className="text-zinc-600">—</span>
                )}
              </DetailRow>

              <DetailRow label="Received">{lead.date}</DetailRow>
            </div>
          </div>

          {/* Notes */}
          {lead.notes && (
            <div className="mt-6 rounded-2xl border border-white/[0.06] bg-black/40 p-4">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500">
                Internal Notes
              </p>
              <p className="mt-2 text-sm leading-6 text-zinc-300">{lead.notes}</p>
            </div>
          )}

          {/* Status actions */}
          <div className="mt-6 border-t border-white/[0.06] pt-6">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-zinc-500">
              Update Status
            </p>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              {ALL_ACTIONS.map((action) => (
                <button
                  key={action.targetStatus}
                  type="button"
                  disabled={isPending || action.targetStatus === lead.status}
                  onClick={() => handleStatusUpdate(action.targetStatus)}
                  className={modalActionClass(
                    action.variant,
                    action.targetStatus === lead.status,
                    isPending,
                  )}
                >
                  {action.label}
                </button>
              ))}
            </div>

            {/* Feedback */}
            <div className="mt-3 min-h-[20px]">
              {(saveStatus === "saving" || isPending) && (
                <p className="text-xs text-zinc-500">Saving...</p>
              )}
              {saveStatus === "error" && !isPending && errorMsg && (
                <p className="text-xs font-semibold text-red-400">{errorMsg}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
