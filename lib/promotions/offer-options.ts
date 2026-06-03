export type OfferKey =
  | "no_discount"
  | "percent_10"
  | "percent_15"
  | "percent_20"
  | "percent_25"
  | "percent_33"
  | "percent_50"
  | "dollars_5"
  | "dollars_10"
  | "dollars_15"
  | "dollars_20"
  | "dollars_25"
  | "bring_friend_20";

export const OFFER_OPTIONS: { key: OfferKey; label: string }[] = [
  { key: "no_discount",     label: "No Discount" },
  { key: "percent_10",      label: "10% Off" },
  { key: "percent_15",      label: "15% Off" },
  { key: "percent_20",      label: "20% Off" },
  { key: "percent_25",      label: "25% Off" },
  { key: "dollars_5",       label: "Save $5" },
  { key: "dollars_10",      label: "Save $10" },
  { key: "dollars_15",      label: "Save $15" },
  { key: "dollars_20",      label: "Save $20" },
  { key: "dollars_25",      label: "Save $25" },
  { key: "bring_friend_20", label: "Bring a Friend — Each Save 20%" },
];

export const BIRTHDAY_OFFER_OPTIONS: {
  key: OfferKey;
  label: string;
  recommended?: true;
}[] = [
  { key: "percent_50", label: "50% Off", recommended: true },
  { key: "percent_33", label: "33% Off" },
  { key: "percent_25", label: "25% Off" },
];

export const OFFER_LABELS: Record<string, string> = {
  ...Object.fromEntries(OFFER_OPTIONS.map(({ key, label }) => [key, label])),
  percent_33: "33% Off",
  percent_50: "50% Off",
};
