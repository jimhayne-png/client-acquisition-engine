"use client";

import { useEffect, useState, useTransition } from "react";
import { CheckCircle2, X } from "lucide-react";
import { submitLead } from "@/app/widget/actions";

type ClaimOfferModalProps = {
  isOpen: boolean;
  onClose: () => void;
  businessId: string;
  source: string;
  offerLabel: string;
  offerKey: string;
  campaignSlug: string;
};

const CONTACT_METHODS = ["Phone", "Email", "Text"] as const;

export function ClaimOfferModal({
  isOpen,
  onClose,
  businessId,
  source,
  offerLabel,
  offerKey,
  campaignSlug,
}: ClaimOfferModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [contactMethod, setContactMethod] = useState<string>("Phone");
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setName("");
      setEmail("");
      setPhone("");
      setContactMethod("Phone");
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
    setErrorMsg(null);

    startTransition(async () => {
      const result = await submitLead({
        businessId,
        customerName: name,
        email,
        phone,
        contactMethod,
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
              Your request has been received.
            </h3>

            <p className="mt-3 text-sm leading-6 text-zinc-400">
              We&apos;ll be in touch shortly with your{" "}
              <span className="font-semibold text-yellow-300">{offerLabel}</span>{" "}
              offer details.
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
              Claim Your Offer
            </h3>

            <div className="mt-1 rounded-xl border border-white/8 bg-white/5 px-4 py-2.5">
              <p className="text-sm font-semibold text-white">{offerLabel}</p>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {/* Name */}
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-[0.15em] text-zinc-400">
                  Name <span className="text-yellow-400">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-yellow-400/50 focus:ring-1 focus:ring-yellow-400/25"
                />
              </div>

              {/* Email */}
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-[0.15em] text-zinc-400">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  autoComplete="email"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-yellow-400/50 focus:ring-1 focus:ring-yellow-400/25"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-[0.15em] text-zinc-400">
                  Phone
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(555) 000-0000"
                  autoComplete="tel"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-yellow-400/50 focus:ring-1 focus:ring-yellow-400/25"
                />
              </div>

              {/* Contact Method */}
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-[0.15em] text-zinc-400">
                  Preferred Contact Method
                </label>
                <div className="flex gap-2">
                  {CONTACT_METHODS.map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setContactMethod(method)}
                      className={
                        contactMethod === method
                          ? "flex-1 rounded-full border border-yellow-400/50 bg-yellow-400/15 py-2 text-xs font-black text-yellow-300 transition"
                          : "flex-1 rounded-full border border-white/10 bg-white/5 py-2 text-xs font-semibold text-zinc-400 transition hover:border-white/20 hover:text-white"
                      }
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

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
                {isPending ? "Submitting..." : "Claim Offer"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
