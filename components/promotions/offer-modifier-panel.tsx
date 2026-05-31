"use client";

const OFFER_OPTIONS = [
  { key: "no_discount", label: "No Discount" },
  { key: "percent_10", label: "10% Off" },
  { key: "percent_15", label: "15% Off" },
  { key: "percent_20", label: "20% Off" },
  { key: "percent_25", label: "25% Off" },
  { key: "dollars_5", label: "$5 Off" },
  { key: "dollars_10", label: "$10 Off" },
  { key: "dollars_15", label: "$15 Off" },
  { key: "dollars_20", label: "$20 Off" },
  {
    key: "bring_friend_20",
    label: "Bring a Friend — Each Get 20% Off",
  },
];

type OfferModifierPanelProps = {
  holidayOfferKey: string;
  evergreenOfferKey: string;
  appreciationOfferKey: string;
  onHolidayOfferChange: (offerKey: string) => void;
  onEvergreenOfferChange: (offerKey: string) => void;
  onAppreciationOfferChange: (offerKey: string) => void;
  isSaving?: boolean;
  saveMessage?: string | null;
};

export function OfferModifierPanel({
  holidayOfferKey,
  evergreenOfferKey,
  appreciationOfferKey,
  onHolidayOfferChange,
  onEvergreenOfferChange,
  onAppreciationOfferChange,
  isSaving = false,
  saveMessage,
}: OfferModifierPanelProps) {
  return (
    <section className="rounded-[2rem] border border-[#D4AF37]/15 bg-[#18181B]/95 p-6 shadow-[0_0_40px_rgba(212,175,55,0.05)]">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#D4AF37]">
            Business-Controlled Offer Strength
          </p>

          <h3 className="mt-3 text-3xl font-black text-[#FAFAFA]">
            Offer Modifier Controls
          </h3>

          <p className="mt-3 max-w-3xl text-sm leading-6 text-zinc-300">
            Businesses can adjust the strength of each offer, but the three
            promotional streams stay locked and active. This protects the
            professionally managed acquisition system.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-white/10 bg-black/40 px-3 py-1 text-xs font-bold text-zinc-300">
              {isSaving ? "Saving changes..." : "Changes save automatically"}
            </span>

            {saveMessage ? (
              <span className="rounded-full border border-[#D4AF37]/25 bg-[#D4AF37]/10 px-3 py-1 text-xs font-bold text-[#D4AF37]">
                {saveMessage}
              </span>
            ) : null}
          </div>
        </div>

        <div className="rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-4 py-2 text-xs font-black uppercase tracking-[0.2em] text-[#D4AF37]">
          Streams Cannot Be Disabled
        </div>
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-3">
        <OfferStreamControl
          title="Holiday Stream"
          slot="Left Slot"
          activeKey={holidayOfferKey}
          onChange={onHolidayOfferChange}
          disabled={isSaving}
        />

        <OfferStreamControl
          title="Smart Evergreen Stream"
          slot="Center Slot"
          activeKey={evergreenOfferKey}
          onChange={onEvergreenOfferChange}
          disabled={isSaving}
        />

        <OfferStreamControl
          title="Appreciation Stream"
          slot="Right Slot"
          activeKey={appreciationOfferKey}
          onChange={onAppreciationOfferChange}
          disabled={isSaving}
        />
      </div>
    </section>
  );
}

function OfferStreamControl({
  title,
  slot,
  activeKey,
  onChange,
  disabled,
}: {
  title: string;
  slot: string;
  activeKey: string;
  onChange: (offerKey: string) => void;
  disabled: boolean;
}) {
  return (
    <div className="rounded-3xl border border-white/10 bg-black/45 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h4 className="text-xl font-black text-white">{title}</h4>

          <p className="mt-1 text-xs font-bold uppercase tracking-[0.25em] text-zinc-500">
            {slot}
          </p>
        </div>

        <span className="rounded-full border border-[#D4AF37]/25 bg-[#D4AF37]/10 px-3 py-1 text-xs font-black text-[#D4AF37]">
          Required
        </span>
      </div>

      <div className="mt-5 space-y-2">
        {OFFER_OPTIONS.map((option) => {
          const isActive = option.key === activeKey;

          return (
            <button
              key={option.key}
              type="button"
              disabled={disabled}
              onClick={() => onChange(option.key)}
              className={
                isActive
                  ? "w-full rounded-2xl border border-[#D4AF37]/45 bg-[#D4AF37]/15 px-4 py-3 text-left text-sm font-black text-[#FACC15] disabled:cursor-not-allowed disabled:opacity-70"
                  : "w-full rounded-2xl border border-white/5 bg-white/[0.03] px-4 py-3 text-left text-sm font-semibold text-zinc-300 transition hover:border-[#D4AF37]/25 hover:bg-[#D4AF37]/10 hover:text-[#FACC15] disabled:cursor-not-allowed disabled:opacity-50"
              }
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}