import {
  getAppreciationPromotionMedia,
  getEvergreenPromotionMedia,
  getHolidayPromotionMedia,
} from "@/lib/promotions/promotion-media-map";
import type { ResolvedPromotions } from "@/types/promotions";

export type ResolvedPromotion = {
  streamKey: "holiday" | "evergreen" | "appreciation";
  title: string;
  shortTitle: string;
  description: string;
  widgetSlot: "left" | "center" | "right";
  offerKey: string;
  offerLabel: string;
  themeKey: string;
};

export type BusinessPromotionContext = {
  timezone: string;
  holidayOfferKey?: string;
  evergreenOfferKey?: string;
  appreciationOfferKey?: string;
};

const OFFER_LABELS: Record<string, string> = {
  no_discount: "No Discount",
  percent_10: "10% Off",
  percent_15: "15% Off",
  percent_20: "20% Off",
  percent_25: "25% Off",
  dollars_5: "$5 Off",
  dollars_10: "$10 Off",
  dollars_15: "$15 Off",
  dollars_20: "$20 Off",
  bring_friend_20: "Bring a Friend — Each Get 20% Off",
};

export function resolveCurrentPromotions(
  context: BusinessPromotionContext,
  now = new Date(),
): ResolvedPromotion[] {
  const holiday = resolveHolidayPromotion(context, now);
  const evergreen = resolveEvergreenPromotion(context, now);
  const appreciation = resolveAppreciationPromotion(context, now);

  return [holiday, evergreen, appreciation];
}

function resolveHolidayPromotion(
  context: BusinessPromotionContext,
  now: Date,
): ResolvedPromotion {
  const month = now.getMonth() + 1;
  const day = now.getDate();

  const offerKey = context.holidayOfferKey ?? "percent_10";
  const base = getHolidayBasePromotion(month, day);

  return {
    streamKey: "holiday",
    title: base.title,
    shortTitle: base.shortTitle,
    description: base.description,
    widgetSlot: "left",
    offerKey,
    offerLabel: OFFER_LABELS[offerKey] ?? OFFER_LABELS.percent_10,
    themeKey: base.themeKey,
  };
}

function resolveEvergreenPromotion(
  context: BusinessPromotionContext,
  now: Date,
): ResolvedPromotion {
  const evergreenPromotions = [
    {
      title: "Rainy Day Special",
      shortTitle: "Rainy Day",
      description:
        "A weather-inspired special designed for relaxing rainy days.",
      themeKey: "rainy_day",
    },

    {
      title: "Beat The Heat Special",
      shortTitle: "Beat The Heat",
      description:
        "A warm-weather featured offer designed for hotter seasonal days.",
      themeKey: "beat_the_heat",
    },

    {
      title: "Cozy Day Special",
      shortTitle: "Cozy Day",
      description:
        "A cozy seasonal special designed for comfortable relaxing days.",
      themeKey: "cozy_day",
    },

    {
      title: "Hometown Victory Special",
      shortTitle: "Hometown Victory",
      description:
        "A community-inspired special celebrating hometown excitement.",
      themeKey: "hometown_victory",
    },

    {
      title: "No Reason At All Special",
      shortTitle: "No Reason At All",
      description:
        "A fun featured special created simply because today felt like a good day for one.",
      themeKey: "no_reason_at_all",
    },

    {
      title: "Last-Minute Opening Special",
      shortTitle: "Last-Minute Opening",
      description:
        "A limited-time opportunity connected to unexpected availability.",
      themeKey: "last_minute_opening",
    },

    {
      title: "Lucky Day Special",
      shortTitle: "Lucky Day",
      description:
        "A cheerful featured offer designed to make today feel like a lucky day.",
      themeKey: "lucky_day",
    },

    {
      title: "Today Only Special",
      shortTitle: "Today Only",
      description:
        "A featured offer available for a limited time today.",
      themeKey: "today_only",
    },
  ];

  const daySeed =
    now.getFullYear() * 1000 +
    (now.getMonth() + 1) * 100 +
    now.getDate();

  const selectedPromotion =
    evergreenPromotions[daySeed % evergreenPromotions.length];

  const offerKey = context.evergreenOfferKey ?? "dollars_10";

  return {
    streamKey: "evergreen",
    title: selectedPromotion.title,
    shortTitle: selectedPromotion.shortTitle,
    description: selectedPromotion.description,
    widgetSlot: "center",
    offerKey,
    offerLabel: OFFER_LABELS[offerKey] ?? OFFER_LABELS.dollars_10,
    themeKey: selectedPromotion.themeKey,
  };
}

function resolveAppreciationPromotion(
  context: BusinessPromotionContext,
  now: Date,
): ResolvedPromotion {
  const weekNumber = getWeekNumber(now);
  const category =
    APPRECIATION_ROTATION[(weekNumber - 1) % APPRECIATION_ROTATION.length];

  const offerKey = context.appreciationOfferKey ?? "percent_10";

  return {
    streamKey: "appreciation",
    title: category.title,
    shortTitle: category.shortTitle,
    description: category.description,
    widgetSlot: "right",
    offerKey,
    offerLabel: OFFER_LABELS[offerKey] ?? OFFER_LABELS.percent_10,
    themeKey: category.themeKey,
  };
}

function getHolidayBasePromotion(month: number, day: number) {
  if (month === 1 && day <= 14) {
    return {
      title: "New Year Special",
      shortTitle: "New Year",
      description:
        "A seasonal promotion designed for new-year momentum and customer activity.",
      themeKey: "new_year",
    };
  }

  if (month === 1) {
    return {
      title: "Winter Appreciation Event",
      shortTitle: "Winter Appreciation",
      description:
        "A winter-season promotion designed to keep business activity moving.",
      themeKey: "winter_appreciation",
    };
  }

  if (month === 2 && day <= 14) {
    return {
      title: "Valentine’s Event",
      shortTitle: "Valentine’s",
      description:
        "A seasonal promotion focused on gifting, appreciation, and connection.",
      themeKey: "valentines",
    };
  }

  if (month === 2) {
    return {
      title: "Self-Care & Appreciation Special",
      shortTitle: "Self-Care",
      description:
        "A late-February promotion focused on appreciation and customer care.",
      themeKey: "self_care",
    };
  }

  if (month === 3 && day <= 10) {
    return {
      title: "Spring Forward Special",
      shortTitle: "Spring Forward",
      description:
        "A seasonal promotion designed around the early March transition.",
      themeKey: "spring_forward",
    };
  }

  if (month === 3 && day <= 20) {
    return {
      title: "St. Patrick’s Day Promotion",
      shortTitle: "St. Patrick’s Day",
      description:
        "A timely March promotion built around St. Patrick’s Day visibility.",
      themeKey: "st_patricks_day",
    };
  }

  if (month === 3) {
    return {
      title: "Spring Seasonal Promotion",
      shortTitle: "Spring Special",
      description:
        "A flexible spring promotion used around Easter, Tax Season, and spring activity.",
      themeKey: "spring",
    };
  }

  if (month === 4 && day <= 14) {
    return {
      title: "Tax Season Promotion",
      shortTitle: "Tax Season",
      description:
        "A spring promotion aligned with tax season timing and customer activity.",
      themeKey: "tax_season",
    };
  }

  if (month === 4) {
    return {
      title: "Easter Promotion",
      shortTitle: "Easter",
      description:
        "A seasonal Easter promotion designed around spring and family activity.",
      themeKey: "easter",
    };
  }

  if (month === 5 && day <= 7) {
    return {
      title: "Cinco de Mayo Promotion",
      shortTitle: "Cinco de Mayo",
      description: "A short seasonal promotion built around early May activity.",
      themeKey: "cinco_de_mayo",
    };
  }

  if (month === 5 && day <= 21) {
    return {
      title: "Mother’s Day Promotion",
      shortTitle: "Mother’s Day",
      description:
        "A major seasonal promotion focused on appreciation, gifting, and family.",
      themeKey: "mothers_day",
    };
  }

  if (month === 5) {
    return {
      title: "Memorial Day Promotion",
      shortTitle: "Memorial Day",
      description:
        "A late-May promotion aligned with Memorial Day weekend activity.",
      themeKey: "memorial_day",
    };
  }

  if (month === 6 && day <= 14) {
    return {
      title: "Graduation Season",
      shortTitle: "Graduation",
      description:
        "A seasonal promotion built around graduation celebrations and family activity.",
      themeKey: "graduation",
    };
  }

  if (month === 6 && day <= 25) {
    return {
      title: "Father’s Day Promotion",
      shortTitle: "Father’s Day",
      description:
        "A seasonal promotion focused on Father’s Day appreciation and gifting.",
      themeKey: "fathers_day",
    };
  }

  if ((month === 6 && day >= 26) || (month === 7 && day <= 7)) {
    return {
      title: "Independence Day Promotion",
      shortTitle: "Independence Day",
      description:
        "A patriotic seasonal promotion aligned with Fourth of July activity.",
      themeKey: "independence_day",
    };
  }

  if (month === 7 && day <= 21) {
    return {
      title: "Mid-Summer Special",
      shortTitle: "Mid-Summer",
      description:
        "A summer promotion designed to maintain customer activity during July.",
      themeKey: "mid_summer",
    };
  }

  if ((month === 7 && day >= 22) || (month === 8 && day <= 7)) {
    return {
      title: "Before or After Vacation Special",
      shortTitle: "Vacation Special",
      description:
        "A seasonal offer for customers preparing for or returning from vacation.",
      themeKey: "vacation",
    };
  }

  if (month === 8 && day <= 21) {
    return {
      title: "Back To School Promotion",
      shortTitle: "Back To School",
      description:
        "A late-summer promotion aligned with back-to-school schedules.",
      themeKey: "back_to_school",
    };
  }

  if ((month === 8 && day >= 22) || (month === 9 && day <= 3)) {
    return {
      title: "Labor Day Promotion",
      shortTitle: "Labor Day",
      description:
        "A seasonal promotion aligned with Labor Day weekend activity.",
      themeKey: "labor_day",
    };
  }

  if (month === 9 && day <= 14) {
    return {
      title: "End Of Summer Special",
      shortTitle: "End Of Summer",
      description:
        "A transition promotion designed to close out summer activity.",
      themeKey: "end_of_summer",
    };
  }

  if (month === 9 && day <= 24) {
    return {
      title: "Fall Appreciation Special",
      shortTitle: "Fall Appreciation",
      description:
        "A fall promotion focused on seasonal appreciation and customer activity.",
      themeKey: "fall_appreciation",
    };
  }

  if ((month === 9 && day >= 25) || (month === 10 && day <= 7)) {
    return {
      title: "Fall Customer Appreciation",
      shortTitle: "Customer Appreciation",
      description:
        "A fall customer-focused promotion leading into the holiday season.",
      themeKey: "fall_customer_appreciation",
    };
  }

  if (month === 10 && day <= 17) {
    return {
      title: "Preparing For The Holidays Promotion",
      shortTitle: "Holiday Prep",
      description:
        "A promotion designed to prepare customers for the upcoming holiday season.",
      themeKey: "holiday_prep",
    };
  }

  if (month === 10) {
    return {
      title: "Halloween Promotion",
      shortTitle: "Halloween",
      description:
        "A late-October seasonal promotion aligned with Halloween activity.",
      themeKey: "halloween",
    };
  }

  if (month === 11 && day <= 14) {
    return {
      title: "Thanksgiving Appreciation Event",
      shortTitle: "Thanksgiving",
      description:
        "A gratitude-focused seasonal promotion for November customer activity.",
      themeKey: "thanksgiving",
    };
  }

  if (month === 11) {
    return {
      title: "Holiday Gift Promotion",
      shortTitle: "Holiday Gift",
      description:
        "A holiday gift-focused promotion designed for early holiday shopping.",
      themeKey: "holiday_gift",
    };
  }

  if (month === 12 && day <= 12) {
    return {
      title: "Welcome Winter Special",
      shortTitle: "Welcome Winter",
      description:
        "An early December seasonal promotion welcoming the winter season.",
      themeKey: "welcome_winter",
    };
  }

  if (month === 12 && day <= 25) {
    return {
      title: "Christmas Promotion",
      shortTitle: "Christmas",
      description:
        "A Christmas promotion focused on seasonal gifting and holiday activity.",
      themeKey: "christmas",
    };
  }

  return {
    title: "New Year Promotion",
    shortTitle: "New Year",
    description:
      "A year-end promotion designed to build momentum into the new year.",
    themeKey: "new_year",
  };
}

const APPRECIATION_ROTATION = [
  {
    title: "Healthcare Worker Appreciation",
    shortTitle: "Healthcare Workers",
    description: "A weekly appreciation offer for healthcare workers.",
    themeKey: "healthcare_worker",
  },
  {
    title: "Police Appreciation",
    shortTitle: "Police",
    description: "A weekly appreciation offer for police professionals.",
    themeKey: "police",
  },
  {
    title: "Firefighter Appreciation",
    shortTitle: "Firefighters",
    description: "A weekly appreciation offer for firefighters.",
    themeKey: "firefighter",
  },
  {
    title: "EMT / Paramedic Appreciation",
    shortTitle: "EMT / Paramedic",
    description: "A weekly appreciation offer for EMTs and paramedics.",
    themeKey: "emt_paramedic",
  },
  {
    title: "Nurse Appreciation",
    shortTitle: "Nurses",
    description: "A weekly appreciation offer for nurses.",
    themeKey: "nurse",
  },
  {
    title: "Veteran Appreciation",
    shortTitle: "Veterans",
    description: "A weekly appreciation offer for veterans.",
    themeKey: "veteran",
  },
  {
    title: "Teacher Appreciation",
    shortTitle: "Teachers",
    description: "A weekly appreciation offer for teachers.",
    themeKey: "teacher",
  },
  {
    title: "Military Appreciation",
    shortTitle: "Military",
    description: "A weekly appreciation offer for military members.",
    themeKey: "military",
  },
  {
    title: "School Staff Appreciation",
    shortTitle: "School Staff",
    description: "A weekly appreciation offer for school staff.",
    themeKey: "school_staff",
  },
  {
    title: "Childcare Worker Appreciation",
    shortTitle: "Childcare Workers",
    description: "A weekly appreciation offer for childcare workers.",
    themeKey: "childcare_worker",
  },
  {
    title: "Social Worker Appreciation",
    shortTitle: "Social Workers",
    description: "A weekly appreciation offer for social workers.",
    themeKey: "social_worker",
  },
  {
    title: "Caregiver Appreciation",
    shortTitle: "Caregivers",
    description: "A weekly appreciation offer for caregivers.",
    themeKey: "caregiver",
  },
  {
    title: "Church Staff Appreciation",
    shortTitle: "Church Staff",
    description: "A weekly appreciation offer for church staff.",
    themeKey: "church_staff",
  },
];

function getWeekNumber(date: Date): number {
  const firstDay = new Date(date.getFullYear(), 0, 1);

  const pastDays = Math.floor(
    (date.getTime() - firstDay.getTime()) / 86400000,
  );

  return Math.floor((pastDays + firstDay.getDay()) / 7) + 1;
}

function mapHolidayTheme(
  themeKey: string,
): "gold" | "emerald" | "winter" | "romantic" {
  if (
    themeKey === "winter_appreciation" ||
    themeKey === "welcome_winter" ||
    themeKey === "christmas" ||
    themeKey === "holiday_gift" ||
    themeKey === "holiday_prep"
  ) {
    return "winter";
  }

  if (
    themeKey === "valentines" ||
    themeKey === "self_care" ||
    themeKey === "mothers_day"
  ) {
    return "romantic";
  }

  if (
    themeKey === "spring_forward" ||
    themeKey === "st_patricks_day" ||
    themeKey === "spring" ||
    themeKey === "easter" ||
    themeKey === "cinco_de_mayo"
  ) {
    return "emerald";
  }

  return "gold";
}

function mapEvergreenTheme(
  themeKey: string,
): "gold" | "emerald" | "blue" | "sunset" {
  if (
    themeKey === "rainy_day" ||
    themeKey === "hometown_victory" ||
    themeKey === "today_only"
  ) {
    return "blue";
  }

  if (
    themeKey === "beat_the_heat" ||
    themeKey === "last_minute_opening"
  ) {
    return "emerald";
  }

  if (
    themeKey === "cozy_day" ||
    themeKey === "no_reason_at_all" ||
    themeKey === "lucky_day"
  ) {
    return "gold";
  }

  return "blue";
}

function mapAppreciationTheme(
  themeKey: string,
): "gold" | "emerald" | "blue" | "purple" {
  if (
    themeKey === "healthcare_worker" ||
    themeKey === "police" ||
    themeKey === "nurse"
  ) {
    return "blue";
  }

  if (
    themeKey === "firefighter" ||
    themeKey === "emt_paramedic" ||
    themeKey === "veteran" ||
    themeKey === "military"
  ) {
    return "gold";
  }

  if (
    themeKey === "caregiver" ||
    themeKey === "childcare_worker" ||
    themeKey === "social_worker"
  ) {
    return "emerald";
  }

  return "purple";
}

export function resolveWidgetPromotions(
  context: BusinessPromotionContext,
  now = new Date(),
): ResolvedPromotions {
  const promotions = resolveCurrentPromotions(context, now);

  const holiday = promotions.find(
    (promotion) => promotion.streamKey === "holiday",
  );

  const evergreen = promotions.find(
    (promotion) => promotion.streamKey === "evergreen",
  );

  const appreciation = promotions.find(
    (promotion) => promotion.streamKey === "appreciation",
  );

  const holidayMedia = holiday
    ? getHolidayPromotionMedia(holiday.themeKey)
    : null;

  const evergreenMedia = evergreen
    ? getEvergreenPromotionMedia(evergreen.themeKey)
    : null;

  const appreciationMedia = appreciation
    ? getAppreciationPromotionMedia(appreciation.themeKey)
    : null;

  return {
    holiday: {
      title: holiday?.title ?? "Holiday Promotion",
      subtitle: holiday?.description,
      offer: holiday?.offerLabel ?? "10% Off",
      startDate: "Current Special",
      endDate: "Limited Time",
      ctaText: "View Special",
      theme: holiday ? mapHolidayTheme(holiday.themeKey) : "gold",
      imageUrl: holidayMedia?.imageUrl,
      mobileImageUrl: holidayMedia?.mobileImageUrl,
      altText: holidayMedia?.altText,
      mediaKey: holidayMedia?.key,
      tone: holidayMedia?.tone,
    },

    evergreen: {
      title: evergreen?.title ?? "Featured Special",
      subtitle: evergreen?.description,
      offer: evergreen?.offerLabel ?? "$10 Off",
      activeWindow: "Available Today",
      ctaText: "View Special",
      theme: evergreen ? mapEvergreenTheme(evergreen.themeKey) : "blue",
      intelligentMode: "Featured Special",
      imageUrl: evergreenMedia?.imageUrl,
      mobileImageUrl: evergreenMedia?.mobileImageUrl,
      altText: evergreenMedia?.altText,
      mediaKey: evergreenMedia?.key,
      tone: evergreenMedia?.tone,
    },

    appreciation: {
      category: appreciation?.shortTitle ?? "Appreciation",
      title: appreciation?.title ?? "Community Appreciation",
      subtitle: appreciation?.description,
      offer: appreciation?.offerLabel ?? "10% Off",
      weekLabel: "Active This Week",
      ctaText: "View Special",
      theme: appreciation
        ? mapAppreciationTheme(appreciation.themeKey)
        : "purple",
      imageUrl: appreciationMedia?.imageUrl,
      mobileImageUrl: appreciationMedia?.mobileImageUrl,
      altText: appreciationMedia?.altText,
      mediaKey: appreciationMedia?.key,
      tone: appreciationMedia?.tone,
    },
  };
}