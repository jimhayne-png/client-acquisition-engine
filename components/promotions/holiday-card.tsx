"use client";

type HolidayCardTheme = "gold" | "emerald" | "winter" | "romantic";

type HolidayCardProps = {
  title: string;
  subtitle?: string;
  offer: string;
  startDate?: string;
  endDate?: string;
  ctaText?: string;
  onCtaClick?: () => void;
  theme?: HolidayCardTheme;
  imageUrl?: string;
  mobileImageUrl?: string;
  altText?: string;
  tone?: string;
};

const themeClasses: Record<HolidayCardTheme, string> = {
  gold:
    "border-yellow-500/40 bg-gradient-to-br from-zinc-950 via-black to-zinc-900 text-yellow-100",
  emerald:
    "border-emerald-500/40 bg-gradient-to-br from-zinc-950 via-emerald-950 to-black text-emerald-100",
  winter:
    "border-sky-300/40 bg-gradient-to-br from-zinc-950 via-slate-900 to-black text-sky-100",
  romantic:
    "border-rose-400/40 bg-gradient-to-br from-zinc-950 via-rose-950 to-black text-rose-100",
};

const badgeClasses: Record<HolidayCardTheme, string> = {
  gold: "border-yellow-400/50 bg-yellow-400/10 text-yellow-200",
  emerald: "border-emerald-400/50 bg-emerald-400/10 text-emerald-200",
  winter: "border-sky-300/50 bg-sky-300/10 text-sky-100",
  romantic: "border-rose-300/50 bg-rose-300/10 text-rose-100",
};

export function HolidayCard({
  title,
  subtitle,
  offer,
  startDate,
  endDate,
  ctaText = "Claim Offer",
  onCtaClick,
  theme = "gold",
  imageUrl,
  mobileImageUrl,
  altText,
}: HolidayCardProps) {
  const dateText =
    startDate && endDate
      ? `${startDate} - ${endDate}`
      : startDate
        ? startDate
        : "Limited-time special";

  return (
    <section
      className={`overflow-hidden rounded-3xl border shadow-2xl ${themeClasses[theme]}`}
    >
      {imageUrl ? (
        <div className="relative aspect-[5/6] overflow-hidden border-b border-white/10 bg-black">
          <picture>
            {mobileImageUrl ? (
              <source media="(max-width: 640px)" srcSet={mobileImageUrl} />
            ) : null}

            <img
              src={imageUrl}
              alt={altText ?? title}
              className="h-full w-full object-contain"
            />
          </picture>

          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        </div>
      ) : null}

      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/50">
              Seasonal Special
            </p>

            <h3 className="mt-3 text-2xl font-semibold tracking-tight text-white">
              {title}
            </h3>
          </div>

          <div
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${badgeClasses[theme]}`}
          >
            Current
          </div>
        </div>

        {subtitle ? (
          <p className="mt-4 max-w-xl text-sm leading-6 text-white/70">
            {subtitle}
          </p>
        ) : null}

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/45">
            Featured Offer
          </p>

          <p className="mt-2 text-3xl font-bold tracking-tight text-white">
            {offer}
          </p>
        </div>

        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-white/55">{dateText}</p>

          <button
            type="button"
            onClick={onCtaClick}
            className="rounded-full border border-white/15 bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-white/90"
          >
            {ctaText}
          </button>
        </div>
      </div>
    </section>
  );
}