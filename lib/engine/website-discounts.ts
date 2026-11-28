export const websiteDiscountOptions = [5, 10, 15, 20, 25] as const;
type WebsiteDiscount = (typeof websiteDiscountOptions)[number];

export type WebsiteDiscounts = {
  holiday?: WebsiteDiscount;
  evergreen?: WebsiteDiscount;
  appreciation?: WebsiteDiscount;
};

export function websiteDiscount(value: unknown) {
  return websiteDiscountOptions.find(option => value === option || value === String(option));
}
