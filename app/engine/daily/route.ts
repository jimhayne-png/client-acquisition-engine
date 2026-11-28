import { vipEmail, sendVipSms } from "@/lib/engine/vip-delivery";
import { vipContent } from "@/lib/engine/vip-message";
import { createHash } from "node:crypto";
import { businessDetails, database, equal, standings, unsubscribeToken } from "@/lib/engine/data";

async function send(to:string,subject:string,text:string,key:string,extra:Record<string,unknown>={}){
 const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{
  Authorization:"Bearer "+process.env.ENGINE_RESEND_API_KEY,"Content-Type":"application/json","Idempotency-Key":key},
  body:JSON.stringify({from:process.env.ENGINE_MAIL_FROM,to:[to],subject,text,...extra}),signal:AbortSignal.timeout(12000)});
 return response.ok;
}
const digest=(...parts:string[])=>createHash("sha256").update(parts.join("|")).digest("hex");

export async function GET(request:Request){
 const token=process.env.ENGINE_CRON_SECRET;
 if(!token||!equal(request.headers.get("authorization")??"","Bearer "+token))return new Response(null,{status:401});
 const emailEnabled=Boolean(process.env.ENGINE_RESEND_API_KEY&&process.env.ENGINE_MAIL_FROM);
 const smsEnabled=Boolean(process.env.ENGINE_TWILIO_ACCOUNT_SID&&process.env.ENGINE_TWILIO_AUTH_TOKEN&&process.env.ENGINE_TWILIO_MESSAGING_SERVICE_SID);
 if(!emailEnabled&&!smsEnabled)return new Response("VIP messaging is unavailable",{status:503});
 const sql=database();
 const businesses=await sql`SELECT slug,vip_logo,(now() AT TIME ZONE timezone)::date::text AS day FROM engine_business`;
 let staffSent=0,vipSent=0,smsAccepted=0,failed=0;
 for(const {slug,day,vip_logo} of businesses){
  const business=await businessDetails(slug);
  if(!business)continue;
  const {contest,rows}=emailEnabled?await standings(business):{contest:null,rows:[]};
  if(contest&&day<contest.ends){
   const board=rows.map(r=>r.name+" · "+r.vip+" VIP · "+r.feedback+" feedback · "+r.points+" points · "+(r.score??"awaiting hours")).join("\n");
   for(const row of rows){
    if((await sql`SELECT 1 FROM engine_daily WHERE business=${slug} AND employee=${row.slug} AND day=${day}::date`).length)continue;
    try{
     if(!await send(row.email,business.name+" staff contest update","Current standings\n\n"+board+"\n\nPrizes\n"+contest.prizes,digest("staff",slug,row.slug,day))){failed++;continue;}
     await sql`INSERT INTO engine_daily(business,employee,day) VALUES(${slug},${row.slug},${day}::date) ON CONFLICT DO NOTHING`;
     staffSent++;
    }catch{failed++;}
   }
  }
  const [weekly]=await sql`SELECT week::text,title,detail,image,preset FROM engine_vip_offer WHERE business=${slug}
   AND week<=${day}::date AND week+7>${day}::date ORDER BY week DESC LIMIT 1`;
  const [birthdayOffer]=await sql`SELECT ${day}::text AS week,title,detail,image,preset FROM engine_vip_birthday_offer WHERE business=${slug}`;
  const birthdayDates=[day.slice(5).replace("-", "")];
  if (birthdayDates[0]==="0228" && new Date(Date.UTC(Number(day.slice(0,4)),1,29)).getUTCMonth()!==1) birthdayDates.push("0229");
  for (const [kind,offer] of [["weekly",weekly],["birthday",birthdayOffer]] as const) {
   if(!offer)continue;
   const birthday=kind==="birthday";
   const {subject,body,sms}=vipContent(business.name,offer.title,offer.detail,birthday);
   const recipients=emailEnabled?await sql`SELECT v.email FROM engine_vip v WHERE v.business=${slug} AND v.email_opt_in
    AND (NOT ${birthday} OR to_char(v.birthday,'MMDD')=ANY(${birthdayDates}::text[]))
    AND NOT EXISTS(SELECT 1 FROM engine_vip_delivery d WHERE d.business=v.business AND d.email=v.email AND d.week=${offer.week}::date AND d.kind=${kind})
    ORDER BY v.email LIMIT 25`:[];
   for(const {email} of recipients){
    const origin=process.env.ENGINE_PUBLIC_URL;
    const secret=process.env.ENGINE_SESSION_SECRET;
    if(!origin||!secret){failed++;continue;}
    const unsubscribe=new URL("/engine/unsubscribe",origin);
    unsubscribe.searchParams.set("business",slug);
    unsubscribe.searchParams.set("email",email);
    unsubscribe.searchParams.set("token",unsubscribeToken(slug,email));
    try{
     const branded=await vipEmail(offer.title,body,vip_logo,offer.image,offer.preset,unsubscribe.href,birthday);
     if(!await send(email,subject,body+"\n\nUnsubscribe: "+unsubscribe.href,digest(kind==="weekly"?"vip":kind,slug,email,offer.week),branded)){failed++;continue;}
     await sql`INSERT INTO engine_vip_delivery(business,email,week,kind) VALUES(${slug},${email},${offer.week}::date,${kind}) ON CONFLICT DO NOTHING`;
     vipSent++;
    }catch{failed++;}
   }
   if (!smsEnabled) continue;
   const phones=await sql`SELECT DISTINCT v.phone FROM engine_vip v WHERE v.business=${slug} AND v.sms_opt_in
    AND (NOT ${birthday} OR to_char(v.birthday,'MMDD')=ANY(${birthdayDates}::text[]))
    AND NOT EXISTS(SELECT 1 FROM engine_vip_sms_delivery d WHERE d.business=v.business AND d.phone=v.phone AND d.week=${offer.week}::date AND d.kind=${kind})
    ORDER BY v.phone LIMIT 25`;
   for(const {phone} of phones){
    const claimed=await sql`INSERT INTO engine_vip_sms_delivery(business,phone,week,kind)
     SELECT ${slug},${phone},${offer.week}::date,${kind} WHERE EXISTS(
       SELECT 1 FROM engine_vip WHERE business=${slug} AND phone=${phone} AND sms_opt_in
       AND (NOT ${birthday} OR to_char(engine_vip.birthday,'MMDD')=ANY(${birthdayDates}::text[])))
     ON CONFLICT DO NOTHING RETURNING phone`;
    if(!claimed.length)continue;
    try {
     const result=await sendVipSms(phone,sms);
     if(result==="accepted"){
      await sql`UPDATE engine_vip_sms_delivery SET accepted_at=now() WHERE business=${slug} AND phone=${phone} AND week=${offer.week}::date AND kind=${kind}`;
      smsAccepted++;
     }else if(result==="opted-out"){
      await sql`UPDATE engine_vip SET sms_opt_in=false WHERE phone=${phone}`;
     }else{
      if(result==="retry")await sql`DELETE FROM engine_vip_sms_delivery WHERE business=${slug} AND phone=${phone} AND week=${offer.week}::date AND kind=${kind}`;
      failed++;
     }
    }catch{failed++;}
   }
  }
 }
 return Response.json({staffSent,vipSent,smsAccepted,failed},{status:failed?502:200});
}
