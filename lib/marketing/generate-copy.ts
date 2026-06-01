export type CopyInput = {
  title: string;
  category: string;
  offerLabel: string;
  streamKey: string;
};

export type SocialPost = {
  caption: string;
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

export function generateSocialPost({ category, offerLabel, streamKey }: CopyInput): SocialPost {
  const key = effectiveKey(category, streamKey);

  const captions: Record<string, string> = {
    holiday: `We're running a featured holiday promotion for a limited time — ${offerLabel}. Mention this post when you contact us to claim your savings. Don't miss out.`,
    evergreen: `A featured promotion is now available — ${offerLabel}. Mention this offer when you reach out to us. Valid for a limited time while it lasts.`,
    appreciation: `We're showing our appreciation with a special offer — ${offerLabel}. Mention this post when you contact us to claim it. Valid for a limited time.`,
    early_bird: `Early savings are here — ${offerLabel}. Contact us and mention this offer to lock in your discount before it's gone. Limited availability.`,
  };

  return {
    caption:
      captions[key] ??
      `Featured promotion available — ${offerLabel}. Mention this offer when you contact us to claim your savings.`,
  };
}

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
