"use client";

import { useState, useTransition } from "react";
import { Cake, Shield, Tag } from "lucide-react";
import { BIRTHDAY_OFFER_OPTIONS, OFFER_OPTIONS, type OfferKey } from "@/lib/promotions/offer-options";

type AnyOfferOption = { key: OfferKey; label: string; recommended?: true };
import { updateStreamOfferKey, updateEarlyBirdUsageLimit } from "@/app/dashboard/actions";

const EARLY_BIRD_LIMIT_OPTIONS = [
  { key: "unlimited",        label: "Unlimited" },
  { key: "once_per_day",     label: "Once per customer per day" },
  { key: "once_per_week",    label: "Once per customer per week" },
  { key: "once_per_2_weeks", label: "Once per customer every 2 weeks" },
  { key: "once_per_month",   label: "Once per customer per month" },
] as const;

const BIRTHDAY_TARGETING = [
  "Facebook Ads",
  "New Customers Only",
  "Ages 25+",
  "~8-Mile Radius",
  "~$5/Day",
  "Must Call to Book",
] as const;

type CampaignCardProps = {
  id: string;
  category: string;
  streamKey: "holiday" | "evergreen" | "appreciation" | "early_bird" | "birthday";
  title: string;
  resolvedImageUrl: string;
  image_path: string;
  style: string | null;
  campaign_type: string | null;
  priority: number | null;
  businessId: string | null;
  currentOfferKey: string;
  currentEarlyBirdLimit?: string;
};

function streamDisplayLabel(streamKey: string, category: string): string {
  if (streamKey === "early_bird") return "Early Bird";
  if (streamKey === "birthday") return "Birthday";
  return category;
}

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
  currentEarlyBirdLimit = "unlimited",
}: CampaignCardProps) {
  // ── Offer modifier state ──────────────────────────────────────────────────
  const [selectedKey, setSelectedKey] = useState(currentOfferKey);
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saved" | "error">("idle");

  // ── Early Bird usage limit state ──────────────────────────────────────────
  const [selectedLimit, setSelectedLimit] = useState(currentEarlyBirdLimit);
  const [isLimitPending, startLimitTransition] = useTransition();
  const [limitSaveStatus, setLimitSaveStatus] = useState<"idle" | "saved" | "error">("idle");
  const [limitErrorMessage, setLimitErrorMessage] = useState<string | null>(null);

  function handleSelect(offerKey: string) {
    if (!businessId || isPending || offerKey === selectedKey) return;

    setSelectedKey(offerKey);
    setSaveStatus("idle");
    setErrorMessage(null);

    startTransition(async () => {
      const result = await updateStreamOfferKey({ businessId, streamKey, offerKey });
      if (result.success) {
        setSaveStatus("saved");
        setErrorMessage(null);
      } else {
        setSaveStatus("error");
        setErrorMessage(result.message ?? "Save failed.");
      }
    });
  }

  function handleLimitSelect(limitKey: string) {
    if (!businessId || isLimitPending || limitKey === selectedLimit) return;

    setSelectedLimit(limitKey);
    setLimitSaveStatus("idle");
    setLimitErrorMessage(null);

    startLimitTransition(async () => {
      const result = await updateEarlyBirdUsageLimit({
        businessId,
        settingValue: limitKey,
      });
      if (result.success) {
        setLimitSaveStatus("saved");
        setLimitErrorMessage(null);
      } else {
        setLimitSaveStatus("error");
        setLimitErrorMessage(result.message ?? "Save failed.");
      }
    });
  }

  const offerOptions: AnyOfferOption[] =
    streamKey === "birthday" ? BIRTHDAY_OFFER_OPTIONS : OFFER_OPTIONS;

  const offerModifierLabel =
    streamKey === "early_bird"
      ? "Early Bird Offer Modifier"
      : streamKey === "birthday"
      ? "Birthday Offer"
      : `${category} offer modifier`;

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
              {streamDisplayLabel(streamKey, category)}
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

        {/* ── Offer modifier ────────────────────────────────────────────── */}
        <div className="mt-6 border-t border-white/[0.08] pt-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Tag size={14} className="text-[#D4AF37]" />
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D4AF37]">
                {offerModifierLabel}
              </p>
            </div>

            {isPending && (
              <span className="text-xs font-semibold text-zinc-500">Saving...</span>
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
            {offerOptions.map((option) => {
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
                  {"recommended" in option && option.recommended && (
                    <span className="ml-1.5 text-[10px] font-black uppercase tracking-wide text-[#D4AF37]/70">
                      rec
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Early Bird usage limit (Early Bird stream only) ───────────── */}
        {streamKey === "early_bird" && (
          <div className="mt-6 border-t border-white/[0.08] pt-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Shield size={14} className="text-sky-400" />
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-sky-400">
                  Early Bird Usage Limit
                </p>
              </div>

              {isLimitPending && (
                <span className="text-xs font-semibold text-zinc-500">Saving...</span>
              )}
              {!isLimitPending && limitSaveStatus === "saved" && (
                <span className="text-xs font-bold text-sky-400">Saved</span>
              )}
              {!isLimitPending && limitSaveStatus === "error" && (
                <span
                  className="max-w-[200px] truncate text-xs font-bold text-red-400"
                  title={limitErrorMessage ?? "Save failed"}
                >
                  {limitErrorMessage ?? "Save failed"}
                </span>
              )}
            </div>

            {!businessId && (
              <p className="mt-2 text-xs font-semibold text-zinc-500">
                Usage limit: requires business_id
              </p>
            )}

            <div className="mt-3 flex flex-wrap gap-2">
              {EARLY_BIRD_LIMIT_OPTIONS.map((option) => {
                const isSelected = option.key === selectedLimit;
                return (
                  <button
                    key={option.key}
                    type="button"
                    disabled={!businessId || isLimitPending}
                    onClick={() => handleLimitSelect(option.key)}
                    className={
                      isSelected
                        ? "rounded-full border border-sky-400/40 bg-sky-400/15 px-3 py-1 text-xs font-black text-sky-300 transition disabled:cursor-not-allowed"
                        : "rounded-full border border-white/[0.08] bg-black/40 px-3 py-1 text-xs font-semibold text-zinc-400 transition hover:border-sky-400/25 hover:text-sky-300 disabled:cursor-not-allowed disabled:opacity-40"
                    }
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Birthday Facebook ad targeting (Birthday stream only) ──────── */}
        {streamKey === "birthday" && (
          <div className="mt-6 border-t border-white/[0.08] pt-5">
            <div className="flex items-center gap-2">
              <Cake size={14} className="text-pink-400" />
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-pink-400">
                Facebook Ad Targeting
              </p>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {BIRTHDAY_TARGETING.map((rule) => (
                <span
                  key={rule}
                  className="rounded-full border border-pink-400/20 bg-pink-400/10 px-3 py-1 text-xs font-semibold text-pink-300"
                >
                  {rule}
                </span>
              ))}
            </div>

            <p className="mt-3 text-xs leading-5 text-zinc-600">
              Valid 3 days before · birthday day · 3 days after
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/5 bg-black/40 p-4">
      <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">{label}</p>
      <p className="mt-2 text-sm font-bold text-zinc-200">{value}</p>
    </div>
  );
}
