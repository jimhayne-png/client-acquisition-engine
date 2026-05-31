export type PromotionMediaTone =
  | "celebratory"
  | "seasonal"
  | "respectful"
  | "appreciation"
  | "gift"
  | "wellness"
  | "community";

export type PromotionMediaTheme =
  | "gold"
  | "winter"
  | "romantic"
  | "spring"
  | "emerald"
  | "patriotic"
  | "summer"
  | "autumn"
  | "harvest"
  | "holiday"
  | "morning"
  | "midday"
  | "gift"
  | "blue"
  | "purple"
  | "red"
  | "green";

export type PromotionMediaAsset = {
  key: string;
  title: string;
  imageUrl: string;
  mobileImageUrl: string;
  altText: string;
  tone: PromotionMediaTone;
  theme: PromotionMediaTheme;
};

export const HOLIDAY_PROMOTION_MEDIA = {
  new_year: {
    key: "new_year",
    title: "New Year Special",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Elegant New Year themed promotional image.",
    tone: "celebratory",
    theme: "gold",
  },

  winter_appreciation: {
    key: "winter_appreciation",
    title: "Winter Appreciation Event",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Warm winter appreciation promotional image.",
    tone: "seasonal",
    theme: "winter",
  },

  valentines: {
    key: "valentines",
    title: "Valentine’s Event",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Premium Valentine’s themed promotional image.",
    tone: "celebratory",
    theme: "romantic",
  },

  self_care: {
    key: "self_care",
    title: "Self-Care & Appreciation Special",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Relaxing self-care themed promotional image.",
    tone: "wellness",
    theme: "romantic",
  },

  spring_forward: {
    key: "spring_forward",
    title: "Spring Forward Special",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Fresh spring themed promotional image.",
    tone: "seasonal",
    theme: "spring",
  },

  st_patricks_day: {
    key: "st_patricks_day",
    title: "St. Patrick’s Day Promotion",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Tasteful St. Patrick’s Day themed promotional image.",
    tone: "celebratory",
    theme: "emerald",
  },

  spring: {
    key: "spring",
    title: "Spring Seasonal Promotion",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Bright spring seasonal promotional image.",
    tone: "seasonal",
    theme: "spring",
  },

  tax_season: {
    key: "tax_season",
    title: "Tax Season Promotion",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Calm tax season promotional image.",
    tone: "wellness",
    theme: "blue",
  },

  easter: {
    key: "easter",
    title: "Easter Promotion",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Soft Easter seasonal promotional image.",
    tone: "seasonal",
    theme: "spring",
  },

  cinco_de_mayo: {
    key: "cinco_de_mayo",
    title: "Cinco de Mayo Promotion",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Tasteful Cinco de Mayo promotional image.",
    tone: "celebratory",
    theme: "emerald",
  },

  mothers_day: {
    key: "mothers_day",
    title: "Mother’s Day Promotion",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Premium Mother’s Day appreciation promotional image.",
    tone: "appreciation",
    theme: "romantic",
  },

  memorial_day: {
    key: "memorial_day",
    title: "Memorial Day Promotion",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Respectful Memorial Day themed promotional image.",
    tone: "respectful",
    theme: "patriotic",
  },

  graduation: {
    key: "graduation",
    title: "Graduation Season",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Elegant graduation season promotional image.",
    tone: "celebratory",
    theme: "gold",
  },

  fathers_day: {
    key: "fathers_day",
    title: "Father’s Day Promotion",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Premium Father’s Day appreciation promotional image.",
    tone: "appreciation",
    theme: "blue",
  },

  independence_day: {
    key: "independence_day",
    title: "Independence Day Promotion",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Tasteful Independence Day promotional image.",
    tone: "celebratory",
    theme: "patriotic",
  },

  mid_summer: {
    key: "mid_summer",
    title: "Mid-Summer Special",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Warm summer promotional image.",
    tone: "seasonal",
    theme: "summer",
  },

  vacation: {
    key: "vacation",
    title: "Before or After Vacation Special",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Vacation season promotional image.",
    tone: "seasonal",
    theme: "summer",
  },

  back_to_school: {
    key: "back_to_school",
    title: "Back To School Promotion",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Back to school themed promotional image.",
    tone: "seasonal",
    theme: "blue",
  },

  labor_day: {
    key: "labor_day",
    title: "Labor Day Promotion",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Labor Day seasonal promotional image.",
    tone: "seasonal",
    theme: "patriotic",
  },

  end_of_summer: {
    key: "end_of_summer",
    title: "End Of Summer Special",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "End of summer promotional image.",
    tone: "seasonal",
    theme: "summer",
  },

  fall_appreciation: {
    key: "fall_appreciation",
    title: "Fall Appreciation Special",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Fall appreciation promotional image.",
    tone: "appreciation",
    theme: "autumn",
  },

  fall_customer_appreciation: {
    key: "fall_customer_appreciation",
    title: "Fall Customer Appreciation",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Fall customer appreciation promotional image.",
    tone: "appreciation",
    theme: "autumn",
  },

  holiday_prep: {
    key: "holiday_prep",
    title: "Preparing For The Holidays Promotion",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Holiday preparation promotional image.",
    tone: "seasonal",
    theme: "holiday",
  },

  halloween: {
    key: "halloween",
    title: "Halloween Promotion",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Tasteful Halloween promotional image.",
    tone: "celebratory",
    theme: "autumn",
  },

  thanksgiving: {
    key: "thanksgiving",
    title: "Thanksgiving Appreciation Event",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Thanksgiving appreciation promotional image.",
    tone: "appreciation",
    theme: "harvest",
  },

  holiday_gift: {
    key: "holiday_gift",
    title: "Holiday Gift Promotion",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Holiday gift promotional image.",
    tone: "gift",
    theme: "holiday",
  },

  welcome_winter: {
    key: "welcome_winter",
    title: "Welcome Winter Special",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Welcome winter promotional image.",
    tone: "seasonal",
    theme: "winter",
  },

  christmas: {
    key: "christmas",
    title: "Christmas Promotion",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Premium Christmas promotional image.",
    tone: "celebratory",
    theme: "holiday",
  },
} satisfies Record<string, PromotionMediaAsset>;

export const EVERGREEN_PROMOTION_MEDIA = {
  rainy_day: {
    key: "rainy_day",
    title: "Rainy Day Special",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Rainy day themed promotional image.",
    tone: "seasonal",
    theme: "blue",
  },

  beat_the_heat: {
    key: "beat_the_heat",
    title: "Beat The Heat Special",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Warm weather themed promotional image.",
    tone: "seasonal",
    theme: "emerald",
  },

  cozy_day: {
    key: "cozy_day",
    title: "Cozy Day Special",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Cozy seasonal promotional image.",
    tone: "seasonal",
    theme: "gold",
  },

  hometown_victory: {
    key: "hometown_victory",
    title: "Hometown Victory Special",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Local celebration themed promotional image.",
    tone: "community",
    theme: "blue",
  },

  no_reason_at_all: {
    key: "no_reason_at_all",
    title: "No Reason At All Special",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Fun surprise promotional image.",
    tone: "celebratory",
    theme: "gold",
  },

  last_minute_opening: {
    key: "last_minute_opening",
    title: "Last-Minute Opening Special",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Limited-time opening promotional image.",
    tone: "seasonal",
    theme: "emerald",
  },

  lucky_day: {
    key: "lucky_day",
    title: "Lucky Day Special",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Lucky day themed promotional image.",
    tone: "celebratory",
    theme: "gold",
  },

  today_only: {
    key: "today_only",
    title: "Today Only Special",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Today only promotional image.",
    tone: "seasonal",
    theme: "blue",
  },
} satisfies Record<string, PromotionMediaAsset>;

export const APPRECIATION_PROMOTION_MEDIA = {
  healthcare_worker: {
    key: "healthcare_worker",
    title: "Healthcare Worker Appreciation",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Healthcare worker appreciation promotional image.",
    tone: "appreciation",
    theme: "blue",
  },

  police: {
    key: "police",
    title: "Police Appreciation",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Police appreciation promotional image.",
    tone: "appreciation",
    theme: "blue",
  },

  firefighter: {
    key: "firefighter",
    title: "Firefighter Appreciation",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Firefighter appreciation promotional image.",
    tone: "appreciation",
    theme: "red",
  },

  emt_paramedic: {
    key: "emt_paramedic",
    title: "EMT / Paramedic Appreciation",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "EMT and paramedic appreciation promotional image.",
    tone: "appreciation",
    theme: "red",
  },

  nurse: {
    key: "nurse",
    title: "Nurse Appreciation",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Nurse appreciation promotional image.",
    tone: "appreciation",
    theme: "blue",
  },

  veteran: {
    key: "veteran",
    title: "Veteran Appreciation",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Veteran appreciation promotional image.",
    tone: "respectful",
    theme: "patriotic",
  },

  teacher: {
    key: "teacher",
    title: "Teacher Appreciation",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Teacher appreciation promotional image.",
    tone: "appreciation",
    theme: "purple",
  },

  military: {
    key: "military",
    title: "Military Appreciation",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Military appreciation promotional image.",
    tone: "respectful",
    theme: "patriotic",
  },

  school_staff: {
    key: "school_staff",
    title: "School Staff Appreciation",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "School staff appreciation promotional image.",
    tone: "appreciation",
    theme: "purple",
  },

  childcare_worker: {
    key: "childcare_worker",
    title: "Childcare Worker Appreciation",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Childcare worker appreciation promotional image.",
    tone: "appreciation",
    theme: "green",
  },

  social_worker: {
    key: "social_worker",
    title: "Social Worker Appreciation",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Social worker appreciation promotional image.",
    tone: "appreciation",
    theme: "green",
  },

  caregiver: {
    key: "caregiver",
    title: "Caregiver Appreciation",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Caregiver appreciation promotional image.",
    tone: "appreciation",
    theme: "emerald",
  },

  church_staff: {
    key: "church_staff",
    title: "Church Staff Appreciation",
    imageUrl: "",
    mobileImageUrl: "",
    altText: "Church staff appreciation promotional image.",
    tone: "appreciation",
    theme: "gold",
  },
} satisfies Record<string, PromotionMediaAsset>;

export function getHolidayPromotionMedia(
  themeKey: string,
): PromotionMediaAsset | null {
  const mediaMap: Record<string, PromotionMediaAsset> = HOLIDAY_PROMOTION_MEDIA;

  return mediaMap[themeKey] ?? null;
}

export function getEvergreenPromotionMedia(
  themeKey: string,
): PromotionMediaAsset | null {
  const mediaMap: Record<string, PromotionMediaAsset> =
    EVERGREEN_PROMOTION_MEDIA;

  return mediaMap[themeKey] ?? null;
}

export function getAppreciationPromotionMedia(
  themeKey: string,
): PromotionMediaAsset | null {
  const mediaMap: Record<string, PromotionMediaAsset> =
    APPRECIATION_PROMOTION_MEDIA;

  return mediaMap[themeKey] ?? null;
}