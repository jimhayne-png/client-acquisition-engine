"use client";

type EvergreenCardTheme = "gold" | "emerald" | "blue" | "sunset";

type EvergreenCardProps = {
  title: string;
  subtitle?: string;
  offer: string;
  activeWindow?: string;
  ctaText?: string;
  onCtaClick?: () => void;
  theme?: EvergreenCardTheme;
  intelligentMode?: string;
  imageUrl?: string;
  mobileImageUrl?: string;
  altText?: string;
  tone?: string;
};

const themeClasses: Record<EvergreenCardTheme, string> = {
  gold:
    "border-yellow-500/40 bg-gradient-to-br from-zinc-950 via-black to-zinc-900 text-yellow-100",
  emerald:
    "border-emerald-500/40 bg-gradient-to-br from-zinc-950 via-emerald-950 to-black text-emerald-100",
  blue:
    "border-cyan-500/40 bg-gradient-to-br from-zinc-950 via-sky-950 to-black text-cyan-100",
  sunset:
    "border-orange-500/40 bg-gradient-to-br from-zinc-950 via-orange-950 to-black text-orange-100",
};

const badgeClasses: Record<EvergreenCardTheme, string> = {
  gold: "border-yellow-400/50 bg-yellow-400/10 text-yellow-200",
  emerald: "border-emerald-400/50 bg-emerald-400/10 text-emerald-200",
  blue: "border-cyan-400/50 bg-cyan-400/10 text-cyan-100",
  sunset: "border-orange-400/50 bg-orange-400/10 text-orange-100",
};

export function EvergreenCard({
  title,
  subtitle,
  offer,
  activeWindow = "Available for a limited time",
  ctaText = "Claim Offer",
  onCtaClick,
  theme = "blue",
  intelligentMode = "Featured Special",
  imageUrl,
  mobileImageUrl,
  altText,
}: EvergreenCardProps) {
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
              {intelligentMode}
            </p>

            <h3 className="mt-3 text-2xl font-semibold tracking-tight text-white">
              {title}
            </h3>
          </div>

          <div
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${badgeClasses[theme]}`}
          >
            Featured
          </div>
        </div>

        {subtitle ? (
          <p className="mt-4 max-w-xl text-sm leading-6 text-white/70">
            {subtitle}
          </p>
        ) : null}

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/45">
            Current Offer
          </p>

          <p className="mt-2 text-3xl font-bold tracking-tight text-white">
            {offer}
          </p>
        </div>

        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-white/55">{activeWindow}</p>

            <p className="mt-1 text-xs uppercase tracking-[0.25em] text-white/35">
              Current Special
            </p>
          </div>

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