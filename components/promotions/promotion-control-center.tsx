"use client";

import { useMemo, useState, useTransition } from "react";

import { saveBusinessOfferSettings } from "@/app/dashboard/actions";
import { OfferModifierPanel } from "@/components/promotions/offer-modifier-panel";
import { PromotionWidget } from "@/components/promotions/promotion-widget";
import { resolveWidgetPromotions } from "@/lib/promotions/resolve-promotions";

type PromotionControlCenterProps = {
  businessId?: string;
  businessName: string;
  timezone: string;
  initialHolidayOfferKey: string;
  initialEvergreenOfferKey: string;
  initialAppreciationOfferKey: string;
};

export function PromotionControlCenter({
  businessId,
  businessName,
  timezone,
  initialHolidayOfferKey,
  initialEvergreenOfferKey,
  initialAppreciationOfferKey,
}: PromotionControlCenterProps) {
  const [holidayOfferKey, setHolidayOfferKey] = useState(
    initialHolidayOfferKey,
  );
  const [evergreenOfferKey, setEvergreenOfferKey] = useState(
    initialEvergreenOfferKey,
  );
  const [appreciationOfferKey, setAppreciationOfferKey] = useState(
    initialAppreciationOfferKey,
  );

  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const widgetPromotions = useMemo(() => {
    return resolveWidgetPromotions({
      timezone,
      holidayOfferKey,
      evergreenOfferKey,
      appreciationOfferKey,
    });
  }, [timezone, holidayOfferKey, evergreenOfferKey, appreciationOfferKey]);

  function persistOfferSettings(nextValues: {
    holidayOfferKey: string;
    evergreenOfferKey: string;
    appreciationOfferKey: string;
  }) {
    if (!businessId) {
      setSaveMessage("Demo mode: add a business record to save settings.");
      return;
    }

    startTransition(async () => {
      const result = await saveBusinessOfferSettings({
        businessId,
        holidayOfferKey: nextValues.holidayOfferKey,
        evergreenOfferKey: nextValues.evergreenOfferKey,
        appreciationOfferKey: nextValues.appreciationOfferKey,
      });

      setSaveMessage(result.message);
    });
  }

  function handleHolidayOfferChange(nextOfferKey: string) {
    setHolidayOfferKey(nextOfferKey);

    persistOfferSettings({
      holidayOfferKey: nextOfferKey,
      evergreenOfferKey,
      appreciationOfferKey,
    });
  }

  function handleEvergreenOfferChange(nextOfferKey: string) {
    setEvergreenOfferKey(nextOfferKey);

    persistOfferSettings({
      holidayOfferKey,
      evergreenOfferKey: nextOfferKey,
      appreciationOfferKey,
    });
  }

  function handleAppreciationOfferChange(nextOfferKey: string) {
    setAppreciationOfferKey(nextOfferKey);

    persistOfferSettings({
      holidayOfferKey,
      evergreenOfferKey,
      appreciationOfferKey: nextOfferKey,
    });
  }

  return (
    <div className="space-y-10">
      <PromotionWidget
        businessName={businessName}
        promotions={widgetPromotions}
      />

      <OfferModifierPanel
        holidayOfferKey={holidayOfferKey}
        evergreenOfferKey={evergreenOfferKey}
        appreciationOfferKey={appreciationOfferKey}
        onHolidayOfferChange={handleHolidayOfferChange}
        onEvergreenOfferChange={handleEvergreenOfferChange}
        onAppreciationOfferChange={handleAppreciationOfferChange}
        isSaving={isPending}
        saveMessage={saveMessage}
      />
    </div>
  );
}