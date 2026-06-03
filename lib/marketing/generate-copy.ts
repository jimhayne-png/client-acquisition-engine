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
  previewText: string;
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
    appreciation: `We're welcoming new customers with something special.\n\n${offerLabel} — available to new clients for a limited time.\n\nMention this post when you contact us to claim your offer.\n\nWe'd love to earn your business.`,
    early_bird: `Act early and save.\n\n${offerLabel} for customers who reach out first.\n\nMention this post to lock in your early access rate.\n\nLimited availability — don't miss your window.`,
  };

  const facebookCaptions: Record<string, string> = {
    holiday: `We're excited to share our ${title} promotion with you!\n\n${offerLabel} is available for a limited time as part of our holiday featured offer. To claim this promotion, simply mention this post when you contact us.\n\nThis is our way of celebrating the season with the community that supports us. We hope to hear from you soon — this offer won't be around forever.`,
    evergreen: `We have a featured promotion running right now and we wanted to make sure you heard about it.\n\n${offerLabel} is available while it lasts. To take advantage, just mention this post when you get in touch with us.\n\nWe love being able to offer value to our community. No complicated sign-ups or fine print — just reach out and mention this post. We look forward to hearing from you.`,
    appreciation: `We want to make it easy for new customers to experience what we do.\n\nWe're featuring a new client offer: ${offerLabel}. If you've been thinking about reaching out, this is a great time to do it.\n\nTo claim this offer, simply mention this post when you contact us. No complicated sign-up — just reach out and we'll take care of you.\n\nWe look forward to welcoming you.`,
    early_bird: `Great news if you've been thinking about reaching out!\n\nWe're offering ${offerLabel} to customers who contact us early. This is a limited promotion — once the spots are filled, this rate goes away.\n\nTo claim your early access savings, mention this post when you get in touch with us. First come, first served.\n\nDon't put it off — we'd love to hear from you.`,
  };

  const hashtagSets: Record<string, string> = {
    holiday: `#HolidaySpecial #HolidaySavings #LocalBusiness #ShopLocal #LimitedTimeOffer #HolidayDeal #CommunitySpecial #SeasonalPromotion`,
    evergreen: `#LocalBusiness #FeaturedOffer #ShopLocal #LimitedTimeOffer #CommunitySpecial #SpecialOffer #BusinessPromotion #SupportLocal`,
    appreciation: `#NewClients #LocalBusiness #ShopLocal #LimitedTimeOffer #CommunitySpecial #NewCustomersWelcome #FirstVisit #SpecialOffer`,
    early_bird: `#EarlyBird #EarlyAccess #LocalBusiness #ShopLocal #LimitedOffer #BookEarly #SaveMore #SpecialOffer`,
  };

  const postingTips: Record<string, string> = {
    holiday: `Post this with the campaign image and pin it to the top of your page while the offer is active. Best days to post: Tuesday through Thursday. Repost the Instagram caption as a Story to maximize reach.`,
    evergreen: `Use the campaign image as your post visual. This promotion can be re-shared weekly while it's running. Pin it to the top of your Facebook page so new visitors see it immediately.`,
    appreciation: `Pair this post with the campaign image and publish it at the start of the week when engagement is highest. Pin it to your profile so new visitors see your offer immediately when they find your page.`,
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

export function generateEmailCopy({ title, category, offerLabel, streamKey }: CopyInput): EmailCopy {
  const key = effectiveKey(category, streamKey);

  const subjects: Record<string, string> = {
    holiday:     `A Special Holiday Offer Just For You`,
    evergreen:   `A Featured Promotion Is Available For You`,
    appreciation: `A Special New Client Offer Just For You`,
    early_bird:  `Early Access Savings — Act Now`,
  };

  const previewTexts: Record<string, string> = {
    holiday:     `A seasonal offer just for you — available while it lasts.`,
    evergreen:   `A featured promotion is waiting for you — limited time only.`,
    appreciation: `A new client introductory offer — available for a limited time.`,
    early_bird:  `Your early access offer is ready — act before it expires.`,
  };

  const bodies: Record<string, string> = {
    holiday: `Hi there,

The holiday season is a great time to connect, and we wanted to reach out with something special just for you.

We're currently featuring a limited-time holiday offer: ${offerLabel}. To redeem this promotion, simply mention this email when you contact us. No complicated process — just reach out and we'll take care of you.

This offer is available while it lasts. We'd encourage you to connect with us soon before it expires.

Wishing you and yours a wonderful season. We look forward to hearing from you.

Warm regards,
[Your Business Name]`,

    evergreen: `Hi there,

We have something we think you'll appreciate, and we wanted to make sure you heard about it directly from us.

We're currently featuring: ${offerLabel}. This is a limited-time promotion available to our customers. To claim it, simply mention this email when you get in touch — we'll do the rest.

We're always looking for ways to offer value to the people who support us, and this is one of them. No hoops to jump through, no fine print to worry about.

We hope to hear from you soon.

Best regards,
[Your Business Name]`,

    appreciation: `Hi there,

We're reaching out because we want to make it easy for new customers to experience what we do — and we have a special offer to help with that.

We're currently featuring: ${offerLabel} for new clients only. This is available for a limited time, and we wanted to make sure you heard about it directly.

To claim this offer, simply mention this email when you contact us. No complicated process — just reach out and we'll take care of you.

We'd love to earn your business and look forward to hearing from you.

Warm regards,
[Your Business Name]`,

    early_bird: `Hi there,

If you've been considering reaching out to us, we have a great reason to act now.

We're offering early access savings — ${offerLabel} — to customers who contact us first. This is a limited promotion, and once the spots are filled, this rate will no longer be available.

To lock in your early access savings, mention this email when you reach out. It's straightforward, and there's no commitment required to get started.

We'd love to hear from you before this window closes.

Best regards,
[Your Business Name]`,
  };

  const ctas: Record<string, string> = {
    holiday:     `Contact us and mention this email to claim your holiday offer.`,
    evergreen:   `Reach out and mention this email to claim your offer.`,
    appreciation: `Contact us and mention this email to claim your new client offer.`,
    early_bird:  `Reach out now and mention this email to lock in your early access savings.`,
  };

  const fallbackSubject    = `A Featured Promotion Is Available For You`;
  const fallbackPreview    = `A limited-time offer is waiting for you — available now.`;
  const fallbackBody       = `Hi there,\n\nWe have a featured promotion available right now that we wanted to share with you.\n\n${offerLabel} is available for a limited time. To claim this offer, simply mention this email when you contact us.\n\nWe hope to hear from you soon.\n\nBest regards,\n[Your Business Name]`;
  const fallbackCta        = `Contact us and mention this email to claim your offer.`;

  return {
    subject:     subjects[key]     ?? fallbackSubject,
    previewText: previewTexts[key] ?? fallbackPreview,
    body:        bodies[key]       ?? fallbackBody,
    cta:         ctas[key]         ?? fallbackCta,
  };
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
      headline: `New Client Welcome Offer`,
      subheadline: `${offerLabel} — Mention this offer when you contact us.`,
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
