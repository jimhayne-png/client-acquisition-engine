import { resolveCurrentPromotions } from "@/lib/promotions/resolve-promotions";
import type { WebsiteDiscounts } from "./website-discounts";
import artwork from "./artwork.json";

type WebsiteOffer = {title: string; detail: string; url: string; artwork: string};

const seasonalArt: Record<string, string> = {
 new_year:"new-year-special", winter_appreciation:"winter-app", valentines:"valentines-special",
 self_care:"valentines-special", spring_forward:"spring-forward-special", st_patricks_day:"st-patricks-day-promotion",
 spring:"spring-forward-special", tax_season:"tax-season-promotion", easter:"happy-easter",
 cinco_de_mayo:"cinco-de-mayo", mothers_day:"happy-mothers-day", memorial_day:"happy-memorial-day",
 graduation:"congratulations-graduates", fathers_day:"happy-fathers-day", independence_day:"happy-independence-day",
 end_of_summer:"end-of-summer", fall_appreciation:"welcome-to-fall", fall_customer_appreciation:"welcome-to-harvest",
 holiday_prep:"preparing-for-the-holidays", halloween:"happy-halloween", thanksgiving:"happy-thanksgiving",
 mid_summer:"end-of-summer", vacation:"end-of-summer", back_to_school:"end-of-summer", labor_day:"end-of-summer",
 holiday_gift:"welcome-to-the-holidays", welcome_winter:"welcome-to-winter", christmas:"merry-christmas",
};
const appreciationArt: Record<string, string> = {
 veteran:"veterans", police:"police-officer", school_staff:"school-staff-worker", caregiver:"caregiver-worker",
};

const promotionCopy: Record<string, string> = {
 new_year: "Celebrate the New Year with a fresh start and {discount}% off.",
 winter_appreciation: "Warm up your winter with {discount}% off as our way of saying thank you.",
 valentines: "Celebrate Valentine’s Day with a treat for someone you love. Enjoy {discount}% off this Valentine’s season.",
 self_care: "Make time for yourself and enjoy {discount}% off a little self-care.",
 spring_forward: "Spring forward into something new with {discount}% off.",
 st_patricks_day: "Celebrate St. Patrick’s Day with a little extra luck and {discount}% off.",
 spring: "Welcome the new season with {discount}% off something you’ve been looking forward to.",
 tax_season: "Give yourself a break this tax season with {discount}% off.",
 easter: "Celebrate Easter with {discount}% off a springtime treat.",
 cinco_de_mayo: "Make your Cinco de Mayo celebration a little sweeter with {discount}% off.",
 mothers_day: "Celebrate Mom this Mother’s Day with {discount}% off something she’ll enjoy.",
 memorial_day: "As we remember those who gave their lives in service, enjoy {discount}% off this Memorial Day weekend.",
 graduation: "Celebrate your graduate’s big milestone with {discount}% off.",
 fathers_day: "Celebrate Dad this Father’s Day with {discount}% off something he’ll enjoy.",
 independence_day: "Celebrate the Fourth of July with {discount}% off during our Independence Day special.",
 mid_summer: "Make the most of summer with {discount}% off a seasonal treat.",
 vacation: "Get ready for your getaway or ease back into your routine with {discount}% off.",
 back_to_school: "Start the school year with one less expense. Enjoy {discount}% off during our back-to-school special.",
 labor_day: "Make the most of the long weekend with {discount}% off during our Labor Day special.",
 end_of_summer: "Savor the last days of summer with {discount}% off.",
 fall_appreciation: "Settle into fall with {discount}% off as our way of saying thank you.",
 fall_customer_appreciation: "Thank you for supporting our business. Enjoy {discount}% off during our fall customer appreciation special.",
 holiday_prep: "Get a head start on the holidays with {discount}% off before the rush.",
 halloween: "Treat yourself this Halloween season with {discount}% off.",
 thanksgiving: "We’re grateful for your support. Enjoy {discount}% off this Thanksgiving season.",
 holiday_gift: "Celebrate the holiday season with {discount}% off a gift for someone on your list.",
 welcome_winter: "Welcome winter with {discount}% off something to brighten the shorter days.",
 christmas: "Celebrate Christmas with {discount}% off a gift for someone special.",

 rainy_day: "Brighten a rainy day with {discount}% off.",
 beat_the_heat: "Take a break from the heat and enjoy {discount}% off.",
 cozy_day: "Slow down, get cozy, and give yourself a little treat with {discount}% off.",
 hometown_victory: "Celebrate a hometown win with {discount}% off.",
 no_reason_at_all: "Give yourself something to smile about with {discount}% off, just because.",
 last_minute_opening: "Have a little time to spare? Grab a last-minute opening and enjoy {discount}% off.",
 lucky_day: "Today might be your lucky day. Enjoy {discount}% off with this special.",
 today_only: "Make today the day you treat yourself. Enjoy {discount}% off today only.",

 healthcare_worker: "Thank you for caring for our community. Healthcare workers get {discount}% off this week.",
 police: "Thank you for serving our community. Police officers get {discount}% off this week.",
 firefighter: "Thank you for answering the call when our community needs you. Firefighters get {discount}% off this week.",
 emt_paramedic: "Thank you for being there when every minute counts. EMTs and paramedics get {discount}% off this week.",
 nurse: "Thank you for the care and comfort you give your patients. Nurses get {discount}% off this week.",
 veteran: "Thank you for your service. Veterans get {discount}% off this week.",
 teacher: "Thank you for helping students learn and grow. Teachers get {discount}% off this week.",
 military: "Thank you for serving and for the sacrifices that come with it. Military members get {discount}% off this week.",
 school_staff: "Thank you for everything you do to make the school day work. School staff get {discount}% off this week.",
 childcare_worker: "Thank you for giving children a safe place to learn and play. Childcare workers get {discount}% off this week.",
 social_worker: "Thank you for showing up for people and families when they need support. Social workers get {discount}% off this week.",
 caregiver: "You spend so much time caring for others. This week, enjoy {discount}% off as our thank-you.",
 church_staff: "Thank you for the work you do to serve your church and community. Church staff get {discount}% off this week.",
};

export function websiteOffers(timezone: string, configured: WebsiteOffer[], now = new Date(), discounts: WebsiteDiscounts = {}) {
 const parts = new Intl.DateTimeFormat("en-US", {timeZone:timezone, year:"numeric", month:"numeric", day:"numeric", hour:"numeric", hourCycle:"h23"})
  .formatToParts(now);
 const part = (key: string) => Number(parts.find(p => p.type === key)?.value);
 const localDate = new Date(part("year"), part("month")-1, part("day"));
 const hour = part("hour");
 const evergreenDaypart = hour < 12 ? 0 : hour < 17 ? 1 : 2;
 const scheduled = resolveCurrentPromotions({timezone,evergreenDaypart},localDate);
 return scheduled.map(promotion => {
  const {themeKey, streamKey} = promotion;
  const themeName = themeKey.replaceAll("_","-");
  const artworkName = {
   holiday: seasonalArt[themeKey] ?? themeName,
   evergreen: themeKey === "last_minute_opening" ? "last-minute-appointment-special" : themeName + "-special",
   appreciation: appreciationArt[themeKey] ?? themeName,
  }[streamKey];
  const path = streamKey+"/"+artworkName;
  const matches = (asset: string) => asset === path+".png" || asset.startsWith(path+"-");
  const saved = configured.find(offer => matches(offer.artwork));
  const label = {holiday:"Holiday",evergreen:"Evergreen",appreciation:"Appreciation"}[streamKey];
  const cadence = {holiday:"Seasonal calendar",evergreen:["Morning offer","Afternoon offer","Evening offer"][evergreenDaypart],appreciation:"Changes weekly"}[streamKey];
  const discount = discounts[streamKey];
  const message = promotionCopy[themeKey];
  const detail = discount && message
   ? message.replace("{discount}", String(discount)) + " Claim your discount before it is gone."
   : "";
  return {
   ...(saved ?? {title:promotion.title,detail,url:"",artwork:artwork.find(matches)??""}),
   label, cadence, discount,
  };
 }).concat(configured.filter(offer => !artwork.includes(offer.artwork)).map(offer=>({...offer,label:"Website offer",cadence:"",discount:undefined})));
}
