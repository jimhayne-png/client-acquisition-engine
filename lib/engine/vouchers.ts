import { createHash, createHmac, randomBytes, scryptSync } from "node:crypto";
import Stripe from "stripe";
import { database, equal, slugPattern } from "./data";

export function voucherCode() { return randomBytes(12).toString("hex"); }
export const codePattern = /^[a-f0-9]{24}$/;
export const uuidPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;

export function voucherStripe() {
 const key=process.env.ENGINE_VOUCHER_STRIPE_KEY;
 if (!key) throw Error("Voucher payments are not configured");
 return new Stripe(key);
}

export function voucherOrigin() {
 const origin=process.env.ENGINE_PUBLIC_URL;
 if (!origin) throw Error("The public Engine URL is not configured");
 const url=new URL(origin);
 if(url.protocol!=="https:") throw Error("Voucher checkout requires HTTPS");
 return url.origin;
}

export const voucherStaffCookie = "engine-voucher-staff";
function signature(value:string) {
 const key=process.env.ENGINE_SESSION_SECRET;
 if(!key||key.length<32) throw Error("Session secret is unavailable");
 return createHmac("sha256",key).update("voucher-staff:"+value).digest("base64url");
}
export function voucherStaffSession(business:string, employee:string, accessHash:string) {
 const value=[business,employee,Math.floor(Date.now()/1000)+43200].join(".");
 return value+"."+signature(value+"."+accessHash);
}
export async function voucherStaff(value:string|undefined,business:string) {
 if(!value)return null;
 const [slug,employee,expires,mac]=value.split(".");
 if(slug!==business||!slugPattern.test(employee)||!(Number(expires)>Date.now()/1000)||!mac)return null;
 const sql=database();
 const [row]=await sql`SELECT s.name, v.access_hash FROM engine_voucher_staff v JOIN engine_staff s
  ON s.business=v.business AND s.slug=v.employee WHERE s.active AND v.business=${business} AND v.employee=${employee}`;
 return row&&equal(mac,signature([slug,employee,expires,row.access_hash].join(".")))?{employee,name:String(row.name)}:null;
}

export function voucherAccessHash(password:string, salt=randomBytes(16).toString("hex")) {
 return salt+":"+scryptSync(password,salt,64).toString("hex");
}

export function dollars(cents:number) {
 return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(cents/100);
}

export async function voucherEmail(email:string,title:string,passUrl:string,id:string) {
 if(!process.env.ENGINE_RESEND_API_KEY||!process.env.ENGINE_MAIL_FROM)return;
 const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{
  Authorization:"Bearer "+process.env.ENGINE_RESEND_API_KEY,"Content-Type":"application/json",
  "Idempotency-Key":createHash("sha256").update("voucher:"+id).digest("hex"),
 },body:JSON.stringify({from:process.env.ENGINE_MAIL_FROM,to:[email],subject:"Your voucher · "+title,
  text:"Save this link and show your voucher at the counter:\n\n"+passUrl}),signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw Error("Voucher email was not accepted");
}
