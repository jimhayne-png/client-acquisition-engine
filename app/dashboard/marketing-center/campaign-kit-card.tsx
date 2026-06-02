"use client";

import { useState } from "react";
import { Download, Mail, Share2 } from "lucide-react";
import {
  generateEmailCopy,
  generateSocialPost,
} from "@/lib/marketing/generate-copy";
import { CopyModal, type ModalState } from "./copy-modal";

export type CampaignForKit = {
  id: string;
  category: string;
  title: string;
  image_path: string;
  style: string | null;
  campaign_type: string | null;
};

type Props = {
  campaign: CampaignForKit;
  offerLabel: string;
  streamKey: string;
  resolvedImageUrl: string;
};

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

function categoryAccentClass(category: string): string {
  switch (category) {
    case "holiday":      return "bg-[#D4AF37]";
    case "evergreen":    return "bg-emerald-400";
    case "appreciation": return "bg-violet-400";
    default:             return "bg-zinc-500";
  }
}

export function CampaignKitCard({
  campaign,
  offerLabel,
  streamKey,
  resolvedImageUrl,
}: Props) {
  const [modal, setModal] = useState<ModalState | null>(null);

  function openAsset() {
    setModal({
      type: "asset",
      campaignTitle: campaign.title,
      imageUrl: resolvedImageUrl,
      offerLabel,
      imagePath: campaign.image_path,
    });
  }

  function openSocial() {
    const data = generateSocialPost({
      title: campaign.title,
      category: campaign.category,
      offerLabel,
      streamKey,
    });
    setModal({
      type: "social",
      data,
      campaignTitle: campaign.title,
      imageUrl: resolvedImageUrl,
      offerLabel,
    });
  }

  function openEmail() {
    const data = generateEmailCopy({
      title: campaign.title,
      category: campaign.category,
      offerLabel,
      streamKey,
    });
    setModal({
      type: "email",
      data,
      campaignTitle: campaign.title,
      imageUrl: resolvedImageUrl,
      offerLabel,
    });
  }

  return (
    <>
      <div className="overflow-hidden rounded-3xl border border-[#D4AF37]/15 bg-[#18181B]/95 transition hover:border-[#D4AF37]/30">
        {/* Category accent bar */}
        <div className={`h-1 w-full ${categoryAccentClass(campaign.category)}`} />

        {/* Image preview */}
        <div className="aspect-[4/3] bg-black/40">
          <img
            src={resolvedImageUrl}
            alt={campaign.title}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="p-5">
          {/* Category badge */}
          <span
            className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold ${categoryBadgeClass(campaign.category)}`}
          >
            {categoryLabel(campaign.category)}
          </span>

          {/* Title */}
          <h3 className="mt-3 text-lg font-black leading-tight text-[#FAFAFA]">
            {campaign.title}
          </h3>

          {/* Offer label */}
          <p className="mt-2 text-sm">
            <span className="text-zinc-600">Offer: </span>
            <span className="font-bold text-[#D4AF37]">{offerLabel}</span>
          </p>

          {/* Style + type tags */}
          <div className="mt-3 flex flex-wrap gap-2">
            {campaign.style && (
              <span className="rounded-full border border-white/[0.08] bg-black/30 px-2.5 py-0.5 text-xs text-zinc-500">
                {campaign.style}
              </span>
            )}
            {campaign.campaign_type && (
              <span className="rounded-full border border-white/[0.08] bg-black/30 px-2.5 py-0.5 text-xs text-zinc-500">
                {campaign.campaign_type}
              </span>
            )}
          </div>

          <p className="mt-2 truncate font-mono text-xs text-zinc-700">
            {campaign.image_path}
          </p>

          {/* Quick actions */}
          <div className="mt-4 border-t border-white/[0.05] pt-4">
            <p className="mb-2.5 text-xs font-bold uppercase tracking-[0.18em] text-zinc-600">
              Quick Actions
            </p>
            <div className="grid grid-cols-2 gap-2">
              {/* Functional: Download Asset */}
              <button
                type="button"
                onClick={openAsset}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-[#D4AF37]/25 bg-[#D4AF37]/10 px-3 py-2 text-xs font-bold text-[#D4AF37]/80 transition hover:border-[#D4AF37]/45 hover:bg-[#D4AF37]/15 hover:text-[#D4AF37]"
              >
                <Download size={12} />
                Download Asset
              </button>

              {/* Functional: Social Post */}
              <button
                type="button"
                onClick={openSocial}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-[#D4AF37]/25 bg-[#D4AF37]/10 px-3 py-2 text-xs font-bold text-[#D4AF37]/80 transition hover:border-[#D4AF37]/45 hover:bg-[#D4AF37]/15 hover:text-[#D4AF37]"
              >
                <Share2 size={12} />
                Social Post
              </button>

              {/* Functional: Email Copy */}
              <button
                type="button"
                onClick={openEmail}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-[#D4AF37]/25 bg-[#D4AF37]/10 px-3 py-2 text-xs font-bold text-[#D4AF37]/80 transition hover:border-[#D4AF37]/45 hover:bg-[#D4AF37]/15 hover:text-[#D4AF37]"
              >
                <Mail size={12} />
                Email Copy
              </button>

            </div>
          </div>
        </div>
      </div>

      {modal && (
        <CopyModal
          category={campaign.category}
          state={modal}
          onClose={() => setModal(null)}
        />
      )}
    </>
  );
}
