export type CopyInput = {
  title: string;
  category: string;
  offerLabel: string;
  streamKey: string;
};

export type SocialPost = {
  instagramCaption: string;
  facebookCaption: string;
  hashtags: string;
  postingTip: string;
};

export type EmailCopy = {
  subject: string;
  headline: string;
  body: string;
  cta: string;
};

export type BannerCopy = {
  headline: string;
  subheadline: string;
};

function effectiveKey(category: string, streamKey: string): string {
  return streamKey === "early_bird" ? "early_bird" : category;
}

// ── Social Post ───────────────────────────────────────────────────────────────

export function generateSocialPost({ title, offerLabel, category, streamKey }: CopyInput): SocialPost {
  const key = effectiveKey(category, streamKey);

  const instagramCaptions: Record<string, string> = {
    holiday: `Our ${title} promotion is live — and it won't last long.\n\n${offerLabel} available for a limited time.\n\nMention this post when you contact us to claim your offer.\n\nDon't wait — this one expires soon.`,
    evergreen: `We're featuring a special promotion right now.\n\n${offerLabel} — available while it lasts.\n\nMention this post when you reach out to us and we'll take care of you.\n\nReach out today to get started.`,
    appreciation: `This offer is for you.\n\n${offerLabel} — our way of saying thank you for your support.\n\nMention this post when you contact us to claim it.\n\nWe appreciate every single one of you.`,
    early_bird: `Act early and save.\n\n${offerLabel} for customers who reach out first.\n\nMention this post to lock in your early access rate.\n\nLimited availability — don't miss your window.`,
  };

  const facebookCaptions: Record<string, string> = {
    holiday: `We're excited to share our ${title} promotion with you!\n\n${offerLabel} is available for a limited time as part of our holiday featured offer. To claim this promotion, simply mention this post when you contact us.\n\nThis is our way of celebrating the season with the community that supports us. We hope to hear from you soon — this offer won't be around forever.`,
    evergreen: `We have a featured promotion running right now and we wanted to make sure you heard about it.\n\n${offerLabel} is available while it lasts. To take advantage, just mention this post when you get in touch with us.\n\nWe love being able to offer value to our community. No complicated sign-ups or fine print — just reach out and mention this post. We look forward to hearing from you.`,
    appreciation: `To our customers — thank you.\n\nWe're running a special appreciation offer: ${offerLabel}. This is our way of giving back to the people who support us and make what we do possible.\n\nTo claim this offer, simply mention this post when you contact us. No hoops to jump through — just reach out and we'll take care of you.\n\nWe genuinely appreciate your continued support.`,
    early_bird: `Great news if you've been thinking about reaching out!\n\nWe're offering ${offerLabel} to customers who contact us early. This is a limited promotion — once the spots are filled, this rate goes away.\n\nTo claim your early access savings, mention this post when you get in touch with us. First come, first served.\n\nDon't put it off — we'd love to hear from you.`,
  };

  const hashtagSets: Record<string, string> = {
    holiday: `#HolidaySpecial #HolidaySavings #LocalBusiness #ShopLocal #LimitedTimeOffer #HolidayDeal #CommunitySpecial #SeasonalPromotion`,
    evergreen: `#LocalBusiness #FeaturedOffer #ShopLocal #LimitedTimeOffer #CommunitySpecial #SpecialOffer #BusinessPromotion #SupportLocal`,
    appreciation: `#CustomerAppreciation #ThankYou #LocalBusiness #ShopLocal #SpecialOffer #WeAppreciateYou #CommunityFirst #CustomerFirst`,
    early_bird: `#EarlyBird #EarlyAccess #LocalBusiness #ShopLocal #LimitedOffer #BookEarly #SaveMore #SpecialOffer`,
  };

  const postingTips: Record<string, string> = {
    holiday: `Post this with the campaign image and pin it to the top of your page while the offer is active. Best days to post: Tuesday through Thursday. Repost the Instagram caption as a Story to maximize reach.`,
    evergreen: `Use the campaign image as your post visual. This promotion can be re-shared weekly while it's running. Pin it to the top of your Facebook page so new visitors see it immediately.`,
    appreciation: `Pair this post with the campaign image and share it at the start of the week when engagement is highest. Consider pinning this to your profile so loyal customers see it first.`,
    early_bird: `Post this as early as possible to create urgency. Use the campaign image and share it again as a Story or Reel to reach a wider audience. Urgency drives action — post now, don't wait.`,
  };

  const fallbackInstagram = `A featured promotion is available right now.\n\n${offerLabel} — for a limited time.\n\nMention this post when you contact us to claim your offer.\n\nReach out today — we'd love to hear from you.`;

  const fallbackFacebook = `We have a featured promotion available right now and wanted to make sure our community heard about it.\n\n${offerLabel} is available for a limited time. To claim this offer, simply mention this post when you contact us.\n\nNo complicated process — just reach out and we'll take care of you. We hope to hear from you soon.`;

  return {
    instagramCaption: instagramCaptions[key] ?? fallbackInstagram,
    facebookCaption: facebookCaptions[key] ?? fallbackFacebook,
    hashtags: hashtagSets[key] ?? `#LocalBusiness #SpecialOffer #ShopLocal #LimitedTimeOffer #CommunitySpecial`,
    postingTip:
      postingTips[key] ??
      `Post this with the campaign image and pin it to your page while the offer is active.`,
  };
}

// ── Email Copy ────────────────────────────────────────────────────────────────

export function generateEmailCopy({ category, offerLabel, streamKey }: CopyInput): EmailCopy {
  const key = effectiveKey(category, streamKey);

  const templates: Record<string, EmailCopy> = {
    holiday: {
      subject: `Your holiday promotion is here — ${offerLabel}`,
      headline: `Holiday Savings — ${offerLabel}`,
      body: `We're featuring a limited-time holiday promotion and wanted to make sure you heard about it. To claim ${offerLabel}, simply mention this email when you contact us. This offer is available for a limited time and cannot be combined with other promotions.`,
      cta: `Contact us today to claim this offer before it expires.`,
    },
    evergreen: {
      subject: `A featured promotion is waiting for you — ${offerLabel}`,
      headline: `Your Featured Offer — ${offerLabel}`,
      body: `We're pleased to offer ${offerLabel} as a featured promotion for our valued customers. To take advantage, simply mention this email when you get in touch with us. This promotion is available for a limited time.`,
      cta: `Reach out today and mention this offer to claim your savings.`,
    },
    appreciation: {
      subject: `A special thank-you offer just for you — ${offerLabel}`,
      headline: `We Appreciate You — ${offerLabel}`,
      body: `As a thank-you to the customers who continue to support us, we're extending a special offer of ${offerLabel}. To claim this promotion, simply mention it when you contact us. We look forward to hearing from you.`,
      cta: `Contact us and mention this offer to claim your savings.`,
    },
    early_bird: {
      subject: `Reserve early and save — ${offerLabel}`,
      headline: `Early Access Savings — ${offerLabel}`,
      body: `Act now and take advantage of our early access promotion — ${offerLabel}. This limited-time offer rewards those who reach out first. Mention this email when you contact us to lock in your savings.`,
      cta: `Contact us today to secure your early access offer.`,
    },
  };

  return (
    templates[key] ?? {
      subject: `A featured promotion is available — ${offerLabel}`,
      headline: `Featured Promotion — ${offerLabel}`,
      body: `We're running a limited-time promotion offering ${offerLabel}. Mention this email when you contact us to claim your savings. Valid for a limited time only.`,
      cta: `Contact us today to claim this offer.`,
    }
  );
}

// ── Banner Copy ───────────────────────────────────────────────────────────────

export function generateBannerCopy({ category, offerLabel, streamKey }: CopyInput): BannerCopy {
  const key = effectiveKey(category, streamKey);

  const templates: Record<string, BannerCopy> = {
    holiday: {
      headline: `Holiday Savings Available`,
      subheadline: `${offerLabel} — Mention this offer when you contact us.`,
    },
    evergreen: {
      headline: `Featured Offer — Limited Time`,
      subheadline: `Claim ${offerLabel} when you reach out today.`,
    },
    appreciation: {
      headline: `A Special Offer for You`,
      subheadline: `${offerLabel} — Valid for a limited time.`,
    },
    early_bird: {
      headline: `Book Early. Save More.`,
      subheadline: `${offerLabel} — Mention this offer when you contact us.`,
    },
  };

  return (
    templates[key] ?? {
      headline: `Featured Promotion`,
      subheadline: `${offerLabel} — Mention this offer when you contact us.`,
    }
  );
}
