"use client";

import { useEffect, useState, useTransition } from "react";
import { CheckCircle2, X } from "lucide-react";
import { submitLead } from "@/app/widget/actions";

const MONTHS = [
  { value: 1,  label: "January"   },
  { value: 2,  label: "February"  },
  { value: 3,  label: "March"     },
  { value: 4,  label: "April"     },
  { value: 5,  label: "May"       },
  { value: 6,  label: "June"      },
  { value: 7,  label: "July"      },
  { value: 8,  label: "August"    },
  { value: 9,  label: "September" },
  { value: 10, label: "October"   },
  { value: 11, label: "November"  },
  { value: 12, label: "December"  },
];

const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

const inputClass =
  "w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-yellow-400/50 focus:ring-1 focus:ring-yellow-400/25";

const selectClass =
  "w-full rounded-2xl border border-white/10 bg-zinc-900 px-4 py-3 text-sm text-white outline-none transition focus:border-yellow-400/50 focus:ring-1 focus:ring-yellow-400/25";

const labelClass =
  "mb-1.5 block text-xs font-bold uppercase tracking-[0.15em] text-zinc-400";

type ClaimOfferModalProps = {
  isOpen: boolean;
  onClose: () => void;
  businessId: string;
  source: string;
  offerLabel: string;
  offerKey: string;
  campaignSlug: string;
};

export function ClaimOfferModal({
  isOpen,
  onClose,
  businessId,
  source,
  offerLabel,
  offerKey,
  campaignSlug,
}: ClaimOfferModalProps) {
  const [name, setName]         = useState("");
  const [phone, setPhone]       = useState("");
  const [email, setEmail]       = useState("");
  const [birthdayMonth, setBirthdayMonth] = useState<string>("");
  const [birthdayDay, setBirthdayDay]     = useState<string>("");
  const [birthdayOptIn, setBirthdayOptIn] = useState(false);
  const [submitted, setSubmitted]   = useState(false);
  const [errorMsg, setErrorMsg]     = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setName("");
      setPhone("");
      setEmail("");
      setBirthdayMonth("");
      setBirthdayDay("");
      setBirthdayOptIn(false);
      setSubmitted(false);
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

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg("Please enter your name.");
      return;
    }
    if (!email.trim()) {
      setErrorMsg("Please enter your email address.");
      return;
    }
    setErrorMsg(null);

    startTransition(async () => {
      const result = await submitLead({
        businessId,
        customerName: name,
        email,
        phone,
        birthdayMonth: birthdayMonth ? parseInt(birthdayMonth, 10) : null,
        birthdayDay: birthdayDay ? parseInt(birthdayDay, 10) : null,
        birthdayClubOptIn: birthdayOptIn,
        source,
        campaignSlug,
        offerKey,
      });

      if (result.success) {
        setSubmitted(true);
      } else {
        setErrorMsg(result.message ?? "Something went wrong. Please try again.");
      }
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-3xl border border-white/10 bg-zinc-950 p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-5 top-5 rounded-full p-1.5 text-zinc-500 transition hover:text-white"
          aria-label="Close"
        >
          <X size={18} />
        </button>

        {submitted ? (
          /* Success state */
          <div className="py-4 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15">
              <CheckCircle2 size={28} className="text-emerald-400" />
            </div>

            <h3 className="mt-5 text-2xl font-black text-white">
              Your offer request has been received.
            </h3>

            <p className="mt-3 text-sm leading-6 text-zinc-400">
              We&apos;ll send your{" "}
              <span className="font-semibold text-yellow-300">{offerLabel}</span>{" "}
              offer details to your email.
            </p>

            <button
              type="button"
              onClick={onClose}
              className="mt-8 w-full rounded-full bg-white py-3 text-sm font-black text-black transition hover:bg-white/90"
            >
              Done
            </button>
          </div>
        ) : (
          /* Form state */
          <>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-yellow-400/70">
              {source}
            </p>

            <h3 className="mt-2 text-2xl font-black text-white">
              Get This Offer by Email
            </h3>

            <p className="mt-1 text-sm leading-6 text-zinc-400">
              Enter your details and we&apos;ll send this offer to you.
            </p>

            <div className="mt-3 rounded-xl border border-white/8 bg-white/5 px-4 py-2.5">
              <p className="text-sm font-semibold text-white">{offerLabel}</p>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {/* Name */}
              <div>
                <label className={labelClass}>
                  Name <span className="text-yellow-400">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                  className={inputClass}
                />
              </div>

              {/* Phone */}
              <div>
                <label className={labelClass}>
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(555) 555-5555"
                  autoComplete="tel"
                  className={inputClass}
                />
              </div>

              {/* Email */}
              <div>
                <label className={labelClass}>
                  Email <span className="text-yellow-400">*</span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  autoComplete="email"
                  className={inputClass}
                />
              </div>

              {/* Birthday (month + day) */}
              <div>
                <label className={labelClass}>
                  Birthday{" "}
                  <span className="normal-case font-normal text-zinc-600">
                    (month &amp; day — no year)
                  </span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={birthdayMonth}
                    onChange={(e) => setBirthdayMonth(e.target.value)}
                    className={selectClass}
                  >
                    <option value="">Month</option>
                    {MONTHS.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={birthdayDay}
                    onChange={(e) => setBirthdayDay(e.target.value)}
                    className={selectClass}
                  >
                    <option value="">Day</option>
                    {DAYS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Birthday Club opt-in */}
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={birthdayOptIn}
                  onChange={(e) => setBirthdayOptIn(e.target.checked)}
                  className="mt-0.5 h-4 w-4 cursor-pointer rounded border-white/20 bg-white/5 accent-yellow-400"
                />
                <span className="text-xs leading-5 text-zinc-400">
                  Add me to the Birthday Club for exclusive birthday offers
                </span>
              </label>

              {/* Error */}
              {errorMsg && (
                <p className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-2.5 text-xs font-semibold text-red-400">
                  {errorMsg}
                </p>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={isPending}
                className="mt-2 w-full rounded-full border border-white/15 bg-white py-3.5 text-sm font-black text-black transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPending ? "Sending..." : "Email Me This Offer"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
