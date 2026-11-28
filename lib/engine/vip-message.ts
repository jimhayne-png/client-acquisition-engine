import { vipPresets } from "./owner-pages";

export function vipPresetImage(choice: string, birthday = false) {
 if (birthday) return "/engine-vip/birthday.jpg";
 return vipPresets.some(([id]) => id === choice) ? "/engine-vip/" + choice + ".jpg" : "";
}

export function vipContent(business: string, title: string, detail: string, birthday = false) {
 return {
  subject: birthday ? business + " birthday offer: " + title : business + " VIP offer: " + title,
  body: birthday ? "Happy birthday!\n\n" + detail : detail,
  sms: business + (birthday ? " VIP: Happy birthday! " : " VIP: ") + title + (detail && detail !== title ? ". " + detail : "") + " Reply STOP to opt out.",
 };
}

export function vipPhone(value: string) {
 const digits = value.replace(/\D/g, "");
 if (digits.length === 10) return "+1" + digits;
 if (digits.length === 11 && digits.startsWith("1")) return "+" + digits;
 return value.startsWith("+") && /^[1-9]\d{7,14}$/.test(digits) ? "+" + digits : "";
}

export function vipOfferCopy(choice: string, scope: string, item: string, title: string, detail: string) {
 if (choice === "free-item") return {title: "Free " + (item || "item"), detail};
 const preset = vipPresets.find(([id]) => id === choice);
 if (!preset) return {title, detail: detail || title};
 const subject = scope === "item" ? item : "the whole bill";
 return {
  title: preset[1] + (scope ? (choice === "bogo" ? " · " : " on ") + subject : ""),
  detail: [scope ? "Applies to " + subject + "." : "", detail].filter(Boolean).join(" "),
 };
}
