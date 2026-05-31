export type PromotionMediaFields = {
  imageUrl?: string;
  mobileImageUrl?: string;
  altText?: string;
  mediaKey?: string;
  tone?: string;
};

export type PromotionTheme =
  | "gold"
  | "emerald"
  | "blue"
  | "winter"
  | "romantic"
  | "purple"
  | "sunset";

export type HolidayPromotion = PromotionMediaFields & {
  title: string;
  subtitle?: string;
  offer: string;
  startDate?: string;
  endDate?: string;
  ctaText?: string;
  theme?: "gold" | "emerald" | "winter" | "romantic";
};

export type EvergreenPromotion = PromotionMediaFields & {
  title: string;
  subtitle?: string;
  offer: string;
  activeWindow?: string;
  ctaText?: string;
  theme?: "gold" | "emerald" | "blue" | "sunset";
  intelligentMode?: string;
};

export type AppreciationPromotion = PromotionMediaFields & {
  category: string;
  title: string;
  subtitle?: string;
  offer: string;
  weekLabel?: string;
  ctaText?: string;
  theme?: "gold" | "emerald" | "blue" | "purple";
};

export type ResolvedPromotions = {
  holiday: HolidayPromotion;
  evergreen: EvergreenPromotion;
  appreciation: AppreciationPromotion;
};