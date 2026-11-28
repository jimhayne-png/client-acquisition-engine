export const ownerPages = [
 ["dashboard", "Dashboard"],
 ["reviews", "Reviews"],
 ["contest", "Employee Contest"],
 ["birthday", "Birthday Campaign"],
 ["vip-offer", "VIP Weekly Offers"],
 ["vouchers", "Fast Money Vouchers"],
 ["acquisition", "Website Rotation Offers"],
 ["manual", "User Manual"],
 ["feeding-america", "Feeding America"],
] as const;

export type OwnerPage = (typeof ownerPages)[number][0];

export function ownerPage(view: string) {
 if (view === "owner") return ownerPages[0];
 return ownerPages.find(([id]) => view === "owner-" + id);
}

export const vipPresets = [
 ["10", "10% off"], ["15", "15% off"], ["20", "20% off"], ["25", "25% off"],
 ["30", "30% off"], ["40", "40% off"], ["50", "50% off"], ["bogo", "Buy one, get one"],
] as const;

export const vipCustomOffers = [
 "Free appetizer with purchase of any meal",
 "Free child's meal with purchase of two adult meals",
 "$5 off any purchase of $20 or more",
 "Buy two, get one free",
] as const;

export const birthdayPresets = [
 ...vipPresets.filter(([id]) => ["20", "25", "30", "50"].includes(id)),
 ["free-item", "Free item"],
] as const;
