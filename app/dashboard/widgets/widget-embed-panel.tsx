"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";

const BUSINESS_ID = "46df3ef9-3cb0-4b94-92fa-648307797daf";
const WIDGET_URL = `https://client-acquisition-engine-eta.vercel.app/widget/${BUSINESS_ID}`;

const EMBED_CODE = `<iframe
  src="https://client-acquisition-engine-eta.vercel.app/widget/${BUSINESS_ID}"
  width="100%"
  height="900"
  style="border:0; border-radius:24px; overflow:hidden;"
></iframe>`;

export function WidgetEmbedPanel() {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(EMBED_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_440px]">
      {/* Live Preview */}
      <div className="overflow-hidden rounded-3xl border border-[#D4AF37]/20 bg-[#18181B]/95">
        <div className="flex items-center justify-between border-b border-[#D4AF37]/10 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#D4AF37]" />
            <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#D4AF37]">
              Live Preview
            </p>
          </div>

          <a
            href={WIDGET_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400 transition hover:text-[#D4AF37]"
          >
            Open in new tab
            <ExternalLink size={12} />
          </a>
        </div>

        <div className="p-4">
          <iframe
            src={WIDGET_URL}
            width="100%"
            height="900"
            style={{ border: 0, borderRadius: "16px" }}
            title="Widget Live Preview"
          />
        </div>
      </div>

      {/* Right column */}
      <div className="flex flex-col gap-6">
        {/* Embed Code */}
        <div className="rounded-3xl border border-[#D4AF37]/15 bg-[#18181B]/95 p-6">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-xl font-black text-[#FAFAFA]">Embed Code</h3>

            <button
              onClick={handleCopy}
              className="flex shrink-0 items-center gap-2 rounded-2xl bg-[#D4AF37]/10 px-4 py-2 text-xs font-black uppercase tracking-wide text-[#D4AF37] transition hover:bg-[#D4AF37]/20"
            >
              {copied ? (
                <>
                  <Check size={13} />
                  Copied!
                </>
              ) : (
                <>
                  <Copy size={13} />
                  Copy
                </>
              )}
            </button>
          </div>

          <p className="mt-3 text-sm leading-6 text-zinc-400">
            Paste this snippet into your website HTML to display live promotions.
            No account required on the visitor&apos;s side.
          </p>

          <pre className="mt-5 overflow-x-auto rounded-2xl border border-white/5 bg-black/60 p-4 font-mono text-xs leading-6 text-zinc-300">
            {EMBED_CODE}
          </pre>
        </div>

        {/* Placement Guidance */}
        <div className="rounded-3xl border border-[#D4AF37]/15 bg-[#18181B]/95 p-6">
          <h3 className="text-xl font-black text-[#FAFAFA]">
            Placement Guidance
          </h3>

          <p className="mt-3 text-sm leading-6 text-zinc-400">
            Implementation notes for adding the widget to a business website.
          </p>

          <ul className="mt-5 space-y-4">
            {[
              {
                step: "01",
                text: "Copy the embed code and paste it into your website HTML where you want the widget to appear.",
              },
              {
                step: "02",
                text: "Recommended placement: homepage specials section, directly below the hero or above the footer.",
              },
              {
                step: "03",
                text: "Works on desktop and mobile — the widget is fully responsive and adapts to any container width.",
              },
              {
                step: "04",
                text: "Updates automatically whenever campaigns rotate or offer settings change. No republishing needed.",
              },
            ].map(({ step, text }) => (
              <li key={step} className="flex items-start gap-4">
                <span className="mt-0.5 shrink-0 rounded-xl bg-[#D4AF37]/10 px-2.5 py-1 text-xs font-black text-[#D4AF37]">
                  {step}
                </span>
                <p className="text-sm leading-6 text-zinc-300">{text}</p>
              </li>
            ))}
          </ul>
        </div>

        {/* Widget URL reference */}
        <div className="rounded-3xl border border-[#D4AF37]/15 bg-[#18181B]/95 p-6">
          <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-[#D4AF37]">
            Widget URL
          </h3>

          <p className="mt-3 break-all rounded-2xl border border-white/5 bg-black/60 px-4 py-3 font-mono text-xs text-zinc-400">
            {WIDGET_URL}
          </p>

          <p className="mt-3 text-xs leading-5 text-zinc-500">
            This URL is public. Anyone with this link can view the widget directly in their browser.
          </p>
        </div>
      </div>
    </div>
  );
}
