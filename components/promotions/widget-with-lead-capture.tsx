"use client";

import { useCallback, useState } from "react";
import { AppreciationCard } from "./appreciation-card";
import { ClaimOfferModal } from "./claim-offer-modal";
import { EvergreenCard } from "./evergreen-card";
import { HolidayCard } from "./holiday-card";
import type { ResolvedPromotions } from "@/types/promotions";

export type LeadCaptureSlot = {
  source: string;
  offerLabel: string;
  offerKey: string;
  campaignSlug: string;
};

type WidgetWithLeadCaptureProps = {
  businessName: string;
  businessId: string;
  promotions: ResolvedPromotions;
  leadCapture: {
    holiday: LeadCaptureSlot;
    evergreen: LeadCaptureSlot;
    appreciation: LeadCaptureSlot;
  };
};

type ActiveSlot = LeadCaptureSlot | null;

export function WidgetWithLeadCapture({
  businessName,
  businessId,
  promotions,
  leadCapture,
}: WidgetWithLeadCaptureProps) {
  const [activeSlot, setActiveSlot] = useState<ActiveSlot>(null);

  const closeModal = useCallback(() => setActiveSlot(null), []);

  return (
    <>
      <section className="rounded-[2rem] border border-white/10 bg-black p-6 shadow-2xl">
        <div className="mb-6 flex flex-col gap-3 border-b border-white/10 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-yellow-400/70">
              {businessName}
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white">
              Current Specials
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/60">
              Explore our latest featured offers, seasonal specials, and
              community appreciation promotions.
            </p>
          </div>

          <div className="rounded-full border border-yellow-400/30 bg-yellow-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-yellow-200">
            Valid for a limited time
          </div>
        </div>

        <div className="grid gap-5 xl:grid-cols-3">
          <HolidayCard
            {...promotions.holiday}
            ctaText="Claim Offer"
            onCtaClick={() => setActiveSlot(leadCapture.holiday)}
          />

          <EvergreenCard
            {...promotions.evergreen}
            ctaText="Claim Offer"
            onCtaClick={() => setActiveSlot(leadCapture.evergreen)}
          />

          <AppreciationCard
            {...promotions.appreciation}
            ctaText="Claim Offer"
            onCtaClick={() => setActiveSlot(leadCapture.appreciation)}
          />
        </div>
      </section>

      {activeSlot && (
        <ClaimOfferModal
          isOpen={true}
          onClose={closeModal}
          businessId={businessId}
          source={activeSlot.source}
          offerLabel={activeSlot.offerLabel}
          offerKey={activeSlot.offerKey}
          campaignSlug={activeSlot.campaignSlug}
        />
      )}
    </>
  );
}
