import { websiteDiscount } from "@/lib/engine/website-discounts";
import { vipOfferCopy, vipPhone } from "@/lib/engine/vip-message";
import { vipUpload } from "@/lib/engine/vip-image";
import { birthdayPresets, ownerPage, vipPresets, vipCustomOffers } from "@/lib/engine/owner-pages";
import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { businessDetails, cookieName, database, emailPattern, ownerSession, passwordMatches, session, slugPattern, validStaffEditor, webUrl } from "@/lib/engine/data";

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin !== request.nextUrl.origin) return new Response("Invalid form origin", {status:403});
  if (Number(request.headers.get("content-length")) > 550000) return new Response("Form too large",{status:413});
  const form = await request.formData();
  const field = (name:string, limit = 200) => String(form.get(name) ?? "").trim().slice(0,limit);
  const slug=field("business"), action=field("action");
  const business=await businessDetails(slug);
  if (!business) return new Response("Business not found",{status:404});
  const sql=database();
  const base="/engine/"+slug;
  const go=(path:string)=>NextResponse.redirect(new URL(path,request.url),303);
  if (action==="login") {
    if (!business.owner_access) return new Response("Owner access is inactive",{status:403});
    const page=base+"/owner-"+(ownerPage(field("returnPage"))?.[0]??"dashboard");
    const [row]=await sql`SELECT password_hash FROM engine_business WHERE slug=${slug}`;
    if (!passwordMatches(field("password"),row.password_hash)) return go(page+"?error=login");
    const response=go(page);
    response.cookies.set(cookieName,session(slug),{httpOnly:true,sameSite:"strict",secure:request.nextUrl.protocol==="https:",path:"/engine",maxAge:28800});
    return response;
  }
  const employee=field("employee"), email=field("email").toLowerCase();
  if (action==="vip" || action==="feedback") {
    const [staff]=await sql`SELECT slug FROM engine_staff WHERE business=${slug} AND slug=${employee} AND active`;
    if (employee && !staff) return new Response("Employee not found",{status:404});
    const page=base+"/"+(field("signupSource")==="cashier" ? "cashier" : employee || "guest");
    if (action==="vip") {
      const phone=vipPhone(field("phone",40)), wantsSms=form.has("smsOptin");
      if (!emailPattern.test(email)||!field("name")||!phone||(!wantsSms&&!form.has("optin"))) return go(page+"?error=vip");
      const month=field("birthdayMonth"), day=field("birthdayDay");
      let birthday=null;
      if(month||day){
       const match=/^([1-9]|1[0-2])$/.test(month)&&/^([1-9]|[12][0-9]|3[01])$/.test(day);
       const date=new Date(Date.UTC(2000,Number(month)-1,Number(day)));
       if(!match||date.getUTCMonth()!==Number(month)-1) return go(page+"?error=vip");
       birthday=date.toISOString().slice(0,10);
      }
      await sql`INSERT INTO engine_vip(business,email,employee,name,phone,email_opt_in,meal_pledged,sms_opt_in,sms_consented_at,birthday)
        VALUES(${slug},${email},${employee || null},${field("name")},${phone},${form.has("optin")},${business.meal_signup},${wantsSms},CASE WHEN ${wantsSms} THEN now() END,${birthday}::date)
        ON CONFLICT(business,email) DO UPDATE SET
          email_opt_in=engine_vip.email_opt_in OR excluded.email_opt_in,
          sms_opt_in=engine_vip.sms_opt_in OR excluded.sms_opt_in,
          phone=excluded.phone,
          birthday=COALESCE(excluded.birthday,engine_vip.birthday),
          sms_consented_at=COALESCE(excluded.sms_consented_at,engine_vip.sms_consented_at)
        WHERE regexp_replace(engine_vip.phone,'[^0-9]','','g')=substring(excluded.phone FROM 2)
          OR (length(excluded.phone)=12 AND excluded.phone LIKE '+1%' AND regexp_replace(engine_vip.phone,'[^0-9]','','g')=substring(excluded.phone FROM 3))`;
      return go(page+"?joined=1");
    }
    const body=field("body",2200);
    if (!body) return go(page+"?error=feedback");
    const cookie = "engine-visit-"+slug;
    const previous=request.cookies.get(cookie)?.value;
    const visit=previous && /^[0-9a-f-]{36}$/.test(previous)?previous:randomUUID();
    await sql`INSERT INTO engine_feedback(business,visit,employee,body,meal_pledged)
      VALUES(${slug},${visit},${employee || null},${body},${business.meal_feedback}) ON CONFLICT DO NOTHING`;
    const response=go(page+"?feedback=1");
    response.cookies.set(cookie,visit,{sameSite:"lax",httpOnly:true,secure:request.nextUrl.protocol==="https:",path:"/engine",maxAge:86400});
    return response;
  }
  if(action==="staff-edit") {
    const token=field("token"), name=field("name");
    if(!name||!validStaffEditor(token,slug,employee))return new Response("Invalid employee editing link",{status:403});
    const photo=form.get("photo");
    let image:string|null=null;
    if(photo instanceof File&&photo.size){
      if(photo.size>300000||!["image/png","image/jpeg","image/webp"].includes(photo.type))
        return go(base+"/staff-edit?employee="+employee+"&token="+token+"&error=photo");
      const bytes=Buffer.from(await photo.arrayBuffer());
      const type=bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))?"image/png":
        bytes[0]===255&&bytes[1]===216&&bytes[2]===255?"image/jpeg":
        bytes.toString("ascii",0,4)==="RIFF"&&bytes.toString("ascii",8,12)==="WEBP"?"image/webp":"";
      if(type!==photo.type)return go(base+"/staff-edit?employee="+employee+"&token="+token+"&error=photo");
      image="data:"+type+";base64,"+bytes.toString("base64");
    }
    await sql`UPDATE engine_staff SET name=${name},bio=${field("bio",400)},
      request=${field("message",500)},photo=COALESCE(${image},photo)
      WHERE business=${slug} AND slug=${employee} AND active`;
    return go(base+"/staff-edit?employee="+employee+"&token="+token+"&saved=1");
  }
  if (!business.owner_access) return new Response("Owner access is inactive",{status:403});
  if (!ownerSession(request.cookies.get(cookieName)?.value,slug)) return new Response("Sign in required",{status:403});
  const slot=Number(field("slot")), title=field("title"), detail=field("detail",800), date=field("date");
  const validDate=/^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date));
  const pageByAction: Record<string, string> = {
    staff:"reviews", "staff-add":"reviews", offer:"acquisition", "website-discounts":"acquisition", "widget-theme":"acquisition", "vip-offer":"vip-offer", "vip-logo":"vip-offer", "vip-birthday":"birthday", "vip-birthday-off":"birthday",
    contest:"contest", hours:"contest", settings:"reviews", "meal-settings":"feeding-america",
  };
  const ownerPath=base+"/owner-"+pageByAction[action];
  const invalid=()=>go(ownerPath+"?error=fields");
  if (action==="staff-add") {
    const name = field("name",120), phone = field("phone",40);
    if (!name || !emailPattern.test(email)) return go(ownerPath+"?error=fields#employee-profiles");
    if (!/^[+0-9(). -]+$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g,""))) return go(ownerPath+"?error=staff-phone#employee-profiles");
    const [created] = await sql`INSERT INTO engine_staff(business,slug,name,email,phone,bio,photo,request,slot,active)
      SELECT ${slug},'staff-'||available.slot,${name},${email},${phone},'','','',available.slot,true
      FROM generate_series(1,12) AS available(slot)
      WHERE NOT EXISTS (SELECT 1 FROM engine_staff WHERE business=${slug} AND slot=available.slot)
      ORDER BY available.slot LIMIT 1
      ON CONFLICT DO NOTHING RETURNING slug`;
    return go(ownerPath+(created?"?saved=1":"?error=staff-limit")+"#employee-profiles");
  } else if (action==="staff") {
    const name=field("name"), bio=field("bio",400), photo=webUrl(field("photo",2048)), message=field("message",500);
    if (!name||!emailPattern.test(email)||!Number.isInteger(slot)||slot<1||slot>12) return invalid();
    await sql`INSERT INTO engine_staff(business,slug,name,email,bio,photo,request,slot,active)
      VALUES(${slug},${"staff-"+slot},${name},${email},${bio},${photo},${message},${slot},true)
      ON CONFLICT(business,slot) DO UPDATE SET name=excluded.name,email=excluded.email,bio=excluded.bio,
      photo=COALESCE(NULLIF(excluded.photo,''),engine_staff.photo),request=excluded.request,active=true`;
  } else if (action==="widget-theme") {
    const theme = form.get("theme");
    if (theme !== "white" && theme !== "black") return invalid();
    await sql`UPDATE engine_business SET widget_theme=${theme} WHERE slug=${slug}`;
  } else if (action==="website-discounts") {
    const holiday = websiteDiscount(form.get("holiday"));
    const evergreen = websiteDiscount(form.get("evergreen"));
    const appreciation = websiteDiscount(form.get("appreciation"));
    if (!holiday || !evergreen || !appreciation) return invalid();
    await sql`UPDATE engine_business SET holiday_discount=${holiday},
      evergreen_discount=${evergreen}, appreciation_discount=${appreciation} WHERE slug=${slug}`;
  } else if (action==="offer") {
    const url=webUrl(field("url",2048));
    if (!title || !detail || !Number.isInteger(slot)||slot<1||slot>12) return invalid();
    await sql`INSERT INTO engine_offers(business,slot,title,detail,url) VALUES(${slug},${slot},${title},${detail},${url})
      ON CONFLICT(business,slot) DO UPDATE SET title=excluded.title,detail=excluded.detail,url=excluded.url`;
  } else if (action==="vip-offer"||action==="vip-birthday") {
    const choice=field("choice"), scope=choice==="free-item"?"item":field("scope"), item=field("item",120);
    const birthdayOffer=action==="vip-birthday";
    const preset=(birthdayOffer?birthdayPresets:vipPresets).find(([id])=>id===choice);
    const custom=!birthdayOffer&&vipCustomOffers.some((_,index)=>choice==="custom-"+(index+1));
    if ((action==="vip-offer"&&!validDate) || (!preset && (!custom || !title))) return invalid();
    if (preset && ((scope!=="bill" && (scope!=="item" || !item)) || (choice==="bogo" && !detail))) return invalid();
    const image=await vipUpload(form.get("offerImage"));
    if (image===null) return go(ownerPath+"?error=image");
    const offer=vipOfferCopy(choice,scope,item,title,detail);
    if(action==="vip-birthday"){
     await sql`INSERT INTO engine_vip_birthday_offer(business,title,detail,image,preset)
       VALUES(${slug},${offer.title},${offer.detail},${image},${preset?choice:""})
       ON CONFLICT(business) DO UPDATE SET title=excluded.title,detail=excluded.detail,image=excluded.image,preset=excluded.preset`;
    }else await sql`INSERT INTO engine_vip_offer(business,week,title,detail,image,preset)
      VALUES(${slug},${date}::date,${offer.title},${offer.detail},${image},${preset?choice:""})
      ON CONFLICT(business,week) DO UPDATE
      SET title=excluded.title,detail=excluded.detail,image=excluded.image,preset=excluded.preset`;
  } else if (action==="vip-birthday-off") {
    await sql`DELETE FROM engine_vip_birthday_offer WHERE business=${slug}`;
  } else if (action==="vip-logo") {
    const logo=await vipUpload(form.get("logo"));
    if(logo===null || (!logo&&!form.has("removeLogo"))) return go(ownerPath+"?error=image");
    await sql`UPDATE engine_business SET vip_logo=${form.has("removeLogo")?"":logo} WHERE slug=${slug}`;
  } else if (action==="contest") {
    const cadence=field("cadence"), prizes=field("prizes",1000);
    const duration={weekly:"7 days",biweekly:"14 days",monthly:"1 month"}[cadence];
    if (!validDate||!duration||!prizes) return invalid();
    await sql`INSERT INTO engine_contest VALUES(${slug},${date}::date,(${date}::date+${duration}::interval)::date,${prizes},${cadence})
      ON CONFLICT(business,starts) DO UPDATE SET ends=excluded.ends,prizes=excluded.prizes,cadence=excluded.cadence`;
  } else if (action==="hours") {
    const hours=Number(field("hours"));
    if (!validDate||!slugPattern.test(employee)||!field("hours")||!Number.isFinite(hours)||hours<0||hours>168) return invalid();
    const rows=await sql`INSERT INTO engine_hours(business,employee,week,hours)
      SELECT s.business,s.slug,${date}::date,${hours} FROM engine_staff s WHERE s.business=${slug} AND s.slug=${employee}
      AND EXISTS(SELECT 1 FROM engine_contest c WHERE c.business=s.business AND ${date}::date>=c.starts
      AND ${date}::date<c.ends AND (${date}::date-c.starts)%7=0)
      ON CONFLICT(business,employee,week) DO UPDATE SET hours=excluded.hours RETURNING employee`;
    if (!rows.length) return invalid();
  } else if (action==="settings") {
    const google = field("google", 2049), yelp = field("yelp", 2049);
    const googleUrl = webUrl(google), yelpUrl = webUrl(yelp);
    if (google.length > 2048 || yelp.length > 2048 || (google && !googleUrl) || (yelp && !yelpUrl)) {
      return go(ownerPath+"?error=review-links");
    }
    await sql`UPDATE engine_business SET google_url=${googleUrl},yelp_url=${yelpUrl} WHERE slug=${slug}`;
  } else if (action==="meal-settings") {
    await sql`UPDATE engine_business SET meal_signup=${form.has("meal_signup")},meal_feedback=${form.has("meal_feedback")} WHERE slug=${slug}`;
  } else return new Response("Unknown action",{status:400});
  return go(ownerPath+"?saved=1");
}
