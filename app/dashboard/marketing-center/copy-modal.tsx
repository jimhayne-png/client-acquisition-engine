"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Copy,
  Download,
  Info,
  Lightbulb,
  Mail,
  X,
} from "lucide-react";
import type { EmailCopy, SocialPost } from "@/lib/marketing/generate-copy";

// ── Modal state discriminated union ──────────────────────────────────────────

export type ModalState =
  | {
      type: "social";
      data: SocialPost;
      campaignTitle: string;
      imageUrl: string;
      offerLabel: string;
    }
  | {
      type: "email";
      data: EmailCopy;
      campaignTitle: string;
      imageUrl: string;
      offerLabel: string;
    }
  | {
      type: "asset";
      campaignTitle: string;
      imageUrl: string;
      offerLabel: string;
      imagePath: string;
    };

type Props = {
  category: string;
  state: ModalState;
  onClose: () => void;
};

// ── Utilities ─────────────────────────────────────────────────────────────────

function toFilename(title: string, imagePath: string): string {
  const dotIdx = imagePath.lastIndexOf(".");
  const ext =
    dotIdx !== -1 ? imagePath.slice(dotIdx + 1).split("?")[0] : "jpg";
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .trim()
    .replace(/\s+/g, "-");
  return `${slug}-campaign.${ext}`;
}

function categoryLabel(category: string): string {
  switch (category) {
    case "holiday":      return "Holiday";
    case "evergreen":    return "Evergreen";
    case "appreciation": return "Appreciation";
    default:             return category;
  }
}

function categoryBadgeClass(category: string): string {
  switch (category) {
    case "holiday":      return "bg-[#D4AF37]/15 text-[#FACC15] border-[#D4AF37]/30";
    case "evergreen":    return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
    case "appreciation": return "bg-violet-500/15 text-violet-400 border-violet-500/30";
    default:             return "bg-zinc-500/15 text-zinc-400 border-zinc-500/30";
  }
}

function copyBtnClass(copied: boolean): string {
  return copied
    ? "flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-400 transition"
    : "flex shrink-0 items-center gap-1.5 rounded-xl border border-[#D4AF37]/25 bg-[#D4AF37]/10 px-3 py-1.5 text-xs font-bold text-[#D4AF37]/80 transition hover:border-[#D4AF37]/40 hover:text-[#D4AF37]";
}

function inlineCopyBtnClass(copied: boolean): string {
  return copied
    ? "flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-400 transition"
    : "flex shrink-0 items-center gap-1.5 rounded-xl border border-[#D4AF37]/25 bg-[#D4AF37]/10 px-2.5 py-1 text-xs font-bold text-[#D4AF37]/80 transition hover:border-[#D4AF37]/40 hover:text-[#D4AF37]";
}

// ── Main modal ────────────────────────────────────────────────────────────────

export function CopyModal({ category, state, onClose }: Props) {
  const [copiedField, setCopiedField]   = useState<string | null>(null);
  const [downloadState, setDownloadState] =
    useState<"idle" | "loading" | "done">("idle");

  useEffect(() => {
    if (copiedField === null) return;
    const t = setTimeout(() => setCopiedField(null), 1500);
    return () => clearTimeout(t);
  }, [copiedField]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function copy(text: string, fieldId: string) {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopiedField(fieldId);
  }

  function isCopied(fieldId: string): boolean {
    return copiedField === fieldId;
  }

  async function handleDownload(imageUrl: string, filename: string) {
    setDownloadState("loading");
    try {
      const res   = await fetch(imageUrl);
      const blob  = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(objUrl);
      setDownloadState("done");
      setTimeout(() => setDownloadState("idle"), 2500);
    } catch {
      setDownloadState("idle");
      window.open(imageUrl, "_blank");
    }
  }

  const modalTypeLabel =
    state.type === "social"
      ? "Social Post"
      : state.type === "email"
        ? "Promotional Email"
        : "Download Asset";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end bg-black/80 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-white/10 bg-zinc-950 sm:mx-auto sm:max-w-xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 rounded-t-3xl border-b border-white/[0.06] bg-zinc-950/95 px-6 py-5 backdrop-blur-sm">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-zinc-500">
              {state.type === "asset" ? "Campaign Asset" : "Ready-to-Use Copy"}
            </p>
            <h2 className="mt-0.5 text-lg font-black text-white">
              {modalTypeLabel}
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span
              className={`rounded-full border px-3 py-1 text-xs font-black uppercase tracking-wide ${categoryBadgeClass(category)}`}
            >
              {categoryLabel(category)}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-1.5 text-zinc-500 transition hover:text-white"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 pb-8 pt-6">

          {/* ── Download Asset ───────────────────────────────────────────── */}
          {state.type === "asset" && (() => {
            const filename = toFilename(state.campaignTitle, state.imagePath);
            return (
              <div className="space-y-5">

                {/* Large image preview */}
                <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-zinc-900">
                  <div className="aspect-[4/3] w-full">
                    <img
                      src={state.imageUrl}
                      alt={state.campaignTitle}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>

                {/* Title + offer below image */}
                <div>
                  <h3 className="text-lg font-black leading-tight text-white">
                    {state.campaignTitle}
                  </h3>
                  <p className="mt-1 text-sm text-zinc-500">
                    Offer:{" "}
                    <span className="font-semibold text-[#D4AF37]">
                      {state.offerLabel}
                    </span>
                  </p>
                </div>

                {/* --- Image File --- */}
                <SectionDivider label="Image File" />

                {/* Image URL */}
                <CopyField
                  label="Image URL"
                  value={state.imageUrl}
                  fieldId="imageUrl"
                  copyLabel="Copy URL"
                  isCopied={isCopied("imageUrl")}
                  onCopy={() => copy(state.imageUrl, "imageUrl")}
                />

                {/* Suggested filename */}
                <CopyField
                  label="Suggested File Name"
                  value={filename}
                  fieldId="filename"
                  copyLabel="Copy Name"
                  isCopied={isCopied("filename")}
                  onCopy={() => copy(filename, "filename")}
                />

                {/* Download button */}
                <button
                  type="button"
                  disabled={downloadState === "loading"}
                  onClick={() => handleDownload(state.imageUrl, filename)}
                  className={`flex w-full items-center justify-center gap-2 rounded-2xl border px-4 py-3.5 text-sm font-black transition disabled:cursor-not-allowed disabled:opacity-60 ${
                    downloadState === "done"
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                      : "border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#D4AF37] hover:border-[#D4AF37]/50 hover:bg-[#D4AF37]/15"
                  }`}
                >
                  {downloadState === "loading" ? (
                    <>
                      <Download size={15} className="animate-bounce" />
                      Downloading…
                    </>
                  ) : downloadState === "done" ? (
                    <>
                      <Check size={15} />
                      Downloaded
                    </>
                  ) : (
                    <>
                      <Download size={15} />
                      Download Image
                    </>
                  )}
                </button>

                {/* --- Usage Guidance --- */}
                <SectionDivider label="Usage Guidance" />

                <div className="space-y-3">
                  {[
                    "Use this image on your website special offer card.",
                    "Use this image with your Social Post captions on Instagram and Facebook.",
                    "Use this image as the email banner visual at the top of your promotional email.",
                  ].map((tip) => (
                    <div key={tip} className="flex items-start gap-3">
                      <div className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4AF37]/50" />
                      <p className="text-sm leading-6 text-zinc-400">{tip}</p>
                    </div>
                  ))}
                </div>

                {/* Tip box */}
                <div className="flex items-start gap-3 rounded-2xl border border-[#D4AF37]/15 bg-[#D4AF37]/[0.05] px-4 py-3">
                  <Lightbulb
                    size={13}
                    className="mt-0.5 shrink-0 text-[#D4AF37]/70"
                  />
                  <p className="text-xs leading-5 text-zinc-400">
                    This image is already optimized for use across web, social,
                    and email. No additional editing is required before posting.
                  </p>
                </div>
              </div>
            );
          })()}

          {/* ── Social Post ─────────────────────────────────────────────── */}
          {state.type === "social" && (
            <div className="space-y-5">

              <CampaignPreview
                imageUrl={state.imageUrl}
                title={state.campaignTitle}
                offerLabel={state.offerLabel}
              />

              <div className="flex items-start gap-3 rounded-2xl border border-sky-500/20 bg-sky-500/[0.06] px-4 py-3">
                <Info size={13} className="mt-0.5 shrink-0 text-sky-400" />
                <p className="text-xs leading-5 text-sky-300/80">
                  Use the campaign image above as the post visual on both
                  Instagram and Facebook. Copy and paste the caption below into
                  your post composer.
                </p>
              </div>

              <PlatformSection
                platform="instagram"
                label="Instagram Caption"
                value={state.data.instagramCaption}
                fieldId="instagram"
                isCopied={isCopied("instagram")}
                onCopy={() => copy(state.data.instagramCaption, "instagram")}
              />

              <PlatformSection
                platform="facebook"
                label="Facebook Post"
                value={state.data.facebookCaption}
                fieldId="facebook"
                isCopied={isCopied("facebook")}
                onCopy={() => copy(state.data.facebookCaption, "facebook")}
              />

              <CopyField
                label="Suggested Hashtags"
                value={state.data.hashtags}
                fieldId="hashtags"
                isCopied={isCopied("hashtags")}
                onCopy={() => copy(state.data.hashtags, "hashtags")}
              />

              <div className="flex items-start gap-3 rounded-2xl border border-[#D4AF37]/15 bg-[#D4AF37]/[0.05] px-4 py-3">
                <Lightbulb
                  size={13}
                  className="mt-0.5 shrink-0 text-[#D4AF37]/70"
                />
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#D4AF37]/70">
                    Posting Tip
                  </p>
                  <p className="mt-1 text-xs leading-5 text-zinc-400">
                    {state.data.postingTip}
                  </p>
                </div>
              </div>

              <div className="border-t border-white/[0.06] pt-5">
                <button
                  type="button"
                  onClick={() => {
                    const all = [
                      `--- Instagram Caption ---`,
                      state.data.instagramCaption,
                      ``,
                      `--- Facebook Post ---`,
                      state.data.facebookCaption,
                      ``,
                      `--- Hashtags ---`,
                      state.data.hashtags,
                    ].join("\n");
                    copy(all, "all");
                  }}
                  className={copyBtnClass(isCopied("all"))}
                >
                  {isCopied("all") ? <Check size={12} /> : <Copy size={12} />}
                  {isCopied("all") ? "Copied to Clipboard" : "Copy All Captions"}
                </button>
              </div>
            </div>
          )}

          {/* ── Promotional Email ────────────────────────────────────────── */}
          {state.type === "email" && (
            <div className="space-y-5">

              <CampaignPreview
                imageUrl={state.imageUrl}
                title={state.campaignTitle}
                offerLabel={state.offerLabel}
              />

              <div className="flex items-start gap-3 rounded-2xl border border-sky-500/20 bg-sky-500/[0.06] px-4 py-3">
                <Mail size={13} className="mt-0.5 shrink-0 text-sky-400" />
                <p className="text-xs leading-5 text-sky-300/80">
                  Use the campaign image above as the email banner visual at the
                  top of your email. Paste each section below into your email
                  platform.
                </p>
              </div>

              <SectionDivider label="Subject & Preview" />

              <CopyField
                label="Subject Line"
                value={state.data.subject}
                fieldId="subject"
                isCopied={isCopied("subject")}
                onCopy={() => copy(state.data.subject, "subject")}
              />

              <CopyField
                label="Preview Text"
                value={state.data.previewText}
                fieldId="preview"
                isCopied={isCopied("preview")}
                onCopy={() => copy(state.data.previewText, "preview")}
              />

              <SectionDivider label="Email Body" />

              <CopyField
                label="Promotional Email Copy"
                value={state.data.body}
                fieldId="body"
                multiline
                copyLabel="Copy Email Copy"
                isCopied={isCopied("body")}
                onCopy={() => copy(state.data.body, "body")}
              />

              <SectionDivider label="Call to Action" />

              <CopyField
                label="CTA Suggestion"
                value={state.data.cta}
                fieldId="cta"
                isCopied={isCopied("cta")}
                onCopy={() => copy(state.data.cta, "cta")}
              />

              <div className="flex items-start gap-3 rounded-2xl border border-[#D4AF37]/15 bg-[#D4AF37]/[0.05] px-4 py-3">
                <Lightbulb
                  size={13}
                  className="mt-0.5 shrink-0 text-[#D4AF37]/70"
                />
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#D4AF37]/70">
                    Usage Tip
                  </p>
                  <p className="mt-1 text-xs leading-5 text-zinc-400">
                    Replace{" "}
                    <span className="font-mono text-zinc-300">
                      [Your Business Name]
                    </span>{" "}
                    with your actual business name before sending. Personalize
                    the greeting if your email platform supports it.
                  </p>
                </div>
              </div>

              <div className="border-t border-white/[0.06] pt-5">
                <button
                  type="button"
                  onClick={() => {
                    const full = [
                      `Subject: ${state.data.subject}`,
                      `Preview: ${state.data.previewText}`,
                      ``,
                      `--- Email Body ---`,
                      state.data.body,
                      ``,
                      `--- Call to Action ---`,
                      state.data.cta,
                    ].join("\n");
                    copy(full, "all");
                  }}
                  className={copyBtnClass(isCopied("all"))}
                >
                  {isCopied("all") ? <Check size={12} /> : <Copy size={12} />}
                  {isCopied("all") ? "Copied to Clipboard" : "Copy Full Email"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Shared sub-components ─────────────────────────────────────────────────────

function CampaignPreview({
  imageUrl,
  title,
  offerLabel,
}: {
  imageUrl: string;
  title: string;
  offerLabel: string;
}) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-white/[0.06] bg-black/30 p-4">
      <div className="aspect-square h-[60px] w-[60px] shrink-0 overflow-hidden rounded-xl bg-zinc-800">
        <img src={imageUrl} alt={title} className="h-full w-full object-cover" />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-black text-white">{title}</p>
        <p className="mt-0.5 text-xs text-zinc-500">
          Offer:{" "}
          <span className="font-semibold text-[#D4AF37]">{offerLabel}</span>
        </p>
      </div>
    </div>
  );
}

function SectionDivider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="h-px flex-1 bg-white/[0.06]" />
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-600">
        {label}
      </p>
      <div className="h-px flex-1 bg-white/[0.06]" />
    </div>
  );
}

function PlatformSection({
  platform,
  label,
  value,
  fieldId,
  isCopied,
  onCopy,
}: {
  platform: "instagram" | "facebook";
  label: string;
  value: string;
  fieldId: string;
  isCopied: boolean;
  onCopy: () => void;
}) {
  const isInstagram = platform === "instagram";
  const dotClass   = isInstagram ? "bg-violet-400" : "bg-blue-400";
  const labelClass = isInstagram
    ? "text-xs font-bold uppercase tracking-[0.18em] text-violet-400"
    : "text-xs font-bold uppercase tracking-[0.18em] text-blue-400";

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className={`h-2 w-2 rounded-full ${dotClass}`} />
          <p className={labelClass}>{label}</p>
        </div>
        <button
          type="button"
          onClick={onCopy}
          className={inlineCopyBtnClass(isCopied)}
        >
          {isCopied ? <Check size={10} /> : <Copy size={10} />}
          {isCopied ? "Copied" : "Copy"}
        </button>
      </div>

      <div className="rounded-2xl border border-white/[0.06] bg-black/40 px-4 py-3">
        <p className="whitespace-pre-line text-sm leading-6 text-zinc-200">
          {value}
        </p>
      </div>
    </div>
  );
}

function CopyField({
  label,
  value,
  fieldId,
  multiline = false,
  copyLabel,
  isCopied,
  onCopy,
}: {
  label: string;
  value: string;
  fieldId: string;
  multiline?: boolean;
  copyLabel?: string;
  isCopied: boolean;
  onCopy: () => void;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500">
          {label}
        </p>
        <button
          type="button"
          onClick={onCopy}
          className={`flex shrink-0 items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-bold transition ${
            isCopied
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
              : "border-[#D4AF37]/25 bg-[#D4AF37]/10 text-[#D4AF37]/80 hover:border-[#D4AF37]/40 hover:text-[#D4AF37]"
          }`}
        >
          {isCopied ? <Check size={10} /> : <Copy size={10} />}
          {isCopied ? "Copied" : (copyLabel ?? "Copy")}
        </button>
      </div>

      <div className="rounded-2xl border border-white/[0.06] bg-black/40 px-4 py-3">
        <p
          className={`text-sm leading-6 text-zinc-200 ${
            multiline ? "whitespace-pre-line" : "truncate"
          }`}
        >
          {value}
        </p>
      </div>
    </div>
  );
}
