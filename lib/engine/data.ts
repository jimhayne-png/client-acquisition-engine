import { neon } from "@neondatabase/serverless";
import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";

export const slugPattern = /^[a-z0-9][a-z0-9-]{0,48}$/;
export const emailPattern = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export const cookieName = "engine-owner";
export function database() {
  if (!process.env.ENGINE_DATABASE_URL) throw new Error("Engine database is unavailable");
  return neon(process.env.ENGINE_DATABASE_URL);
}
import { reviewLink as webUrl } from "./review-links";
export { webUrl };
export function equal(a: string, b: string) {
  const left = Buffer.from(a), right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}
export function passwordMatches(password: string, stored: string) {
  const [salt, digest] = stored.split(":");
  return !!salt && !!digest && equal(scryptSync(password, salt, 64).toString("hex"), digest);
}
function sign(value: string) {
  const key = process.env.ENGINE_SESSION_SECRET;
  if (!key || key.length < 32) throw new Error("Engine session secret is unavailable");
  return createHmac("sha256", key).update(value).digest("base64url");
}
export function session(business: string) {
  const value = business + "." + (Math.floor(Date.now() / 1000) + 28800);
  return value + "." + sign(value);
}
export function ownerSession(value: string | undefined, business: string) {
  if (!value) return false;
  const [slug, until, signature] = value.split(".");
  return slug === business && Number(until) > Date.now() / 1000 && !!signature &&
    equal(signature, sign(slug + "." + until));
}
type Business = {owner_access:boolean;slug:string; name:string; industry:string; timezone:string; google_url:string; yelp_url:string; meal_signup:boolean; meal_feedback:boolean; holiday_discount:number|null; evergreen_discount:number|null; appreciation_discount:number|null};
export async function businessDetails(slug: string) {
  if (!slugPattern.test(slug)) return undefined;
  const sql=database();
  const [row] = await sql`SELECT slug,name,industry,timezone,google_url,yelp_url,meal_signup,meal_feedback,holiday_discount,evergreen_discount,appreciation_discount,
    CASE to_jsonb(b)->>'access_mode'
    WHEN 'paused' THEN false
    WHEN 'manual' THEN coalesce((to_jsonb(b)->>'access_until')::timestamptz > now(), false)
    ELSE true END AS owner_access
    FROM engine_business b WHERE slug=${slug}`;
  return row as Business | undefined;
}
export async function standings(business: Business) {
  const sql=database();
  const [contest] = await sql`SELECT starts::text, ends::text,prizes,cadence
    FROM engine_contest WHERE business=${business.slug}
    AND starts <= (now() AT TIME ZONE ${business.timezone})::date
    ORDER BY starts DESC LIMIT 1`;
  if (!contest) return {contest:null, rows:[]};
  const rows=await sql`
    WITH week_range AS (
      SELECT generate_series(${contest.starts}::date,
          LEAST(${contest.ends}::date-1,(now() AT TIME ZONE ${business.timezone})::date),
          '7 days')::date AS week
    )
    SELECT s.slug, s.name, s.email, v.count AS vip, f.count AS feedback,
      100*v.count + 200*f.count AS points, h.hours,
      CASE WHEN h.complete AND h.hours > 0
        THEN round((100*v.count + 200*f.count)::numeric / h.hours, 2) END::text AS score
    FROM engine_staff s
    CROSS JOIN LATERAL (SELECT count(*)::int AS count FROM engine_vip
      WHERE business=s.business AND employee=s.slug AND
      (created AT TIME ZONE ${business.timezone})::date >= ${contest.starts}::date AND
      (created AT TIME ZONE ${business.timezone})::date < ${contest.ends}::date) v
    CROSS JOIN LATERAL (SELECT count(*)::int AS count FROM engine_feedback
      WHERE business=s.business AND employee=s.slug AND
      (created AT TIME ZONE ${business.timezone})::date >= ${contest.starts}::date AND
      (created AT TIME ZONE ${business.timezone})::date < ${contest.ends}::date) f
    CROSS JOIN LATERAL (SELECT COALESCE(sum(e.hours),0)::numeric AS hours,
      count(e.hours)=count(*) AS complete FROM week_range w LEFT JOIN engine_hours e
      ON e.business=s.business AND e.employee=s.slug AND e.week=w.week) h
    WHERE s.business=${business.slug} AND s.active
    ORDER BY (CASE WHEN h.complete AND h.hours>0 THEN (100*v.count + 200*f.count)::numeric/h.hours END) DESC NULLS LAST, s.name`;
  return {contest,rows};
}
export function unsubscribeToken(business:string,email:string) {
  return sign("unsubscribe:"+business+":"+email);
}

export function staffEditorToken(business:string, employee:string) {
  const expires=Math.floor(Date.now()/1000)+604800;
  return expires+"."+sign("staff:"+business+":"+employee+":"+expires);
}
export function validStaffEditor(token:string,business:string,employee:string) {
  const [expires,signature]=token.split(".");
  return slugPattern.test(employee)&&Number(expires)>Date.now()/1000&&!!signature&&
    equal(signature,sign("staff:"+business+":"+employee+":"+expires));
}
export function profilePhoto(value:string) {
  return /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(value)?value:webUrl(value);
}
