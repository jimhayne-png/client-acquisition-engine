"use client";

import { useState, useTransition } from "react";
import { Tag } from "lucide-react";
import { OFFER_OPTIONS } from "@/lib/promotions/offer-options";
import { updateStreamOfferKey } from "@/app/dashboard/actions";

type CampaignCardProps = {
  id: string;
  category: string;
  streamKey: "holiday" | "evergreen" | "appreciation" | "early_bird";
  title: string;
  resolvedImageUrl: string;
  image_path: string;
  style: string | null;
  campaign_type: string | null;
  priority: number | null;
  businessId: string | null;
  currentOfferKey: string;
};

export function CampaignCard({
  category,
  streamKey,
  title,
  resolvedImageUrl,
  image_path,
  style,
  campaign_type,
  priority,
  businessId,
  currentOfferKey,
}: CampaignCardProps) {
  const [selectedKey, setSelectedKey] = useState(currentOfferKey);
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saved" | "error">(
    "idle",
  );

  function handleSelect(offerKey: string) {
    if (!businessId || isPending || offerKey === selectedKey) return;

    setSelectedKey(offerKey);
    setSaveStatus("idle");
    setErrorMessage(null);

    console.log("[CampaignCard] handleSelect:", { businessId, category, offerKey });

    startTransition(async () => {
      const result = await updateStreamOfferKey({
        businessId,
        streamKey,
        offerKey,
      });
      if (result.success) {
        setSaveStatus("saved");
        setErrorMessage(null);
      } else {
        setSaveStatus("error");
        setErrorMessage(result.message);
      }
    });
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-[#D4AF37]/15 bg-[#18181B]/95 transition hover:border-[#D4AF37]/50 hover:shadow-[0_0_45px_rgba(212,175,55,0.08)]">
      <div className="aspect-[5/6] bg-black/40">
        <img
          src={resolvedImageUrl}
          alt={title}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#D4AF37]">
              {streamKey === "early_bird" ? "Early Bird" : category}
            </p>

            <h2 className="mt-3 text-3xl font-black">{title}</h2>
          </div>

          <span className="rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3 py-1 text-xs font-black uppercase tracking-wide text-[#D4AF37]">
            Active
          </span>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3">
          <Metric label="Style" value={style ?? "standard"} />
          <Metric label="Type" value={campaign_type ?? category} />
          <Metric label="Priority" value={String(priority ?? 999)} />
        </div>

        <p className="mt-4 text-xs text-zinc-500">{image_path}</p>

        <div className="mt-6 border-t border-white/[0.08] pt-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Tag size={14} className="text-[#D4AF37]" />

              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D4AF37]">
                {streamKey === "early_bird"
                  ? "Early Bird Offer Modifier"
                  : `${category} offer modifier`}
              </p>
            </div>

            {isPending && (
              <span className="text-xs font-semibold text-zinc-500">
                Saving...
              </span>
            )}

            {!isPending && saveStatus === "saved" && (
              <span className="text-xs font-bold text-[#D4AF37]">Saved</span>
            )}

            {!isPending && saveStatus === "error" && (
              <span
                className="max-w-[200px] truncate text-xs font-bold text-red-400"
                title={errorMessage ?? "Save failed"}
              >
                {errorMessage ?? "Save failed"}
              </span>
            )}
          </div>

          {!businessId && (
            <p className="mt-2 text-xs font-semibold text-zinc-500">
              Selected offer: requires business_id
            </p>
          )}

          <div className="mt-3 flex flex-wrap gap-2">
            {OFFER_OPTIONS.map((option) => {
              const isSelected = option.key === selectedKey;

              return (
                <button
                  key={option.key}
                  type="button"
                  disabled={!businessId || isPending}
                  onClick={() => handleSelect(option.key)}
                  className={
                    isSelected
                      ? "rounded-full border border-[#D4AF37]/45 bg-[#D4AF37]/15 px-3 py-1 text-xs font-black text-[#FACC15] transition disabled:cursor-not-allowed"
                      : "rounded-full border border-white/[0.08] bg-black/40 px-3 py-1 text-xs font-semibold text-zinc-400 transition hover:border-[#D4AF37]/30 hover:text-[#FACC15] disabled:cursor-not-allowed disabled:opacity-40"
                  }
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/5 bg-black/40 p-4">
      <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">
        {label}
      </p>

      <p className="mt-2 text-sm font-bold text-zinc-200">{value}</p>
    </div>
  );
}
