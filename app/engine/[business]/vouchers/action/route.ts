import {demoEmployees,demoVoucherState,readVoucherOffer,voucherDemoCookie} from "@/lib/engine/voucher-offers";
import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { businessDetails, cookieName, database, emailPattern, ownerSession, passwordMatches } from "@/lib/engine/data";
import { codePattern, uuidPattern, voucherAccessHash, voucherCode, voucherEmail, voucherOrigin, voucherStaff, voucherStaffCookie, voucherStaffSession, voucherStripe } from "@/lib/engine/vouchers";

export async function POST(request:NextRequest,{params}:{params:Promise<{business:string}>}) {
 if(request.headers.get("origin")!==request.nextUrl.origin)return new Response("Invalid request origin",{status:403});
 const {business}=await params;
 const details=business==="demo"?null:await businessDetails(business);
 if(business!=="demo"&&!details)return new Response(null,{status:404});
 const form=await request.formData();
 const field=(key:string)=>String(form.get(key)??"").trim();
 const action=field("action"), id=field("id"), code=field("code").toLowerCase().replace(/[\s-]/g,"");
 const root="/engine/"+business+"/vouchers/";
 const go=(path:string)=>NextResponse.redirect(new URL(root+path,request.url),303);
 if(business==="demo"){
  const state=demoVoucherState(request.cookies.get(voucherDemoCookie)?.value);
  const existing=state.offers.find(offer=>offer.id===id);
  if(action==="create"||(action==="edit"&&existing)){
   const values=readVoucherOffer(form);
   if(!values)return go("manage?error=fields#offer-form");
   if(existing&&action==="edit")Object.assign(existing,values);
   else state.offers.unshift({...values,id:randomUUID(),active:true});
  }else if((action==="archive"||action==="resume")&&existing){
   existing.active=action==="resume";
  }else if(action==="staff-access"&&demoEmployees.some(employee=>employee.slug===field("employee"))){
   const staffId=field("employee");
   state.enabled=state.enabled.filter(employee=>employee!==staffId);
   if(!form.has("removeAccess"))state.enabled.push(staffId);
  }else return go("manage?error=fields");
  const saved=JSON.stringify(state);
  if(encodeURIComponent(saved).length>3700)return go("manage?error=practice-limit");
  const response=go("manage?saved=1");
  response.cookies.set(voucherDemoCookie,saved,{path:root,httpOnly:true,sameSite:"strict",secure:request.nextUrl.protocol==="https:",maxAge:86400});
  return response;
 }
 const sql=database();
 if(action==="buy") {
  if(!uuidPattern.test(id))return go("shop?error=offer");
  const [offer]=await sql`SELECT o.*,a.stripe_account,a.commission_bps FROM engine_voucher_offers o JOIN engine_voucher_accounts a USING(business)
   WHERE o.business=${business} AND o.id=${id} AND o.active`;
  if(!offer||!process.env.ENGINE_VOUCHER_STRIPE_KEY||!process.env.ENGINE_VOUCHER_WEBHOOK_SECRET)return go("shop?error=checkout");
  const origin=voucherOrigin(), stripe=voucherStripe(), purchase=randomUUID(), pass=voucherCode();
  const commission=Math.floor(offer.price*offer.commission_bps/10000);
  await sql`INSERT INTO engine_vouchers(id,business,offer,code,title,terms,price,commission,stripe_account,state,return_title,return_terms)
   VALUES(${purchase},${business},${id},${pass},${offer.title},${offer.terms},${offer.price},${commission},${offer.stripe_account},'pending',${offer.return_title},${offer.return_terms})`;
  try {
   const session=await stripe.checkout.sessions.create({
    mode:"payment",
    phone_number_collection:{enabled:true},
    line_items:[{quantity:1,price_data:{currency:"usd",unit_amount:offer.price,product_data:{name:offer.title}}}],
    metadata:{engine_voucher:purchase},
    payment_intent_data:{application_fee_amount:commission||undefined,metadata:{engine_voucher:purchase}},
    success_url:origin+root+"pass?code="+pass,cancel_url:origin+root+"shop",
   },{stripeAccount:offer.stripe_account,idempotencyKey:"engine-voucher-"+purchase});
   if(!session.url)return go("shop?error=checkout");
   return NextResponse.redirect(session.url,303);
  }catch(error){console.error("Voucher checkout creation failed",error instanceof Error?error.name:"Unknown");return go("shop?error=checkout");}
 }
 if(action==="staff-login") {
  const employee=field("employee"),password=field("password");
  if(password.length<16||password.length>128)return go("staff?error=login");
  const [row]=await sql`SELECT v.access_hash FROM engine_voucher_staff v JOIN engine_staff s
   ON s.business=v.business AND s.slug=v.employee WHERE s.active AND v.business=${business} AND v.employee=${employee}`;
  if(!row||!passwordMatches(password,row.access_hash))return go("staff?error=login");
  const response=go("staff");
  response.cookies.set(voucherStaffCookie,voucherStaffSession(business,employee,row.access_hash),{httpOnly:true,secure:request.nextUrl.protocol==="https:",sameSite:"strict",path:root,maxAge:43200});
  return response;
 }
 if(action==="staff-logout") {
  const response=go("staff");
  response.cookies.set(voucherStaffCookie,"",{path:root,maxAge:0});
  response.cookies.set("engine-voucher-lookup","",{path:root,maxAge:0});
  return response;
 }
 if(action==="staff-lookup"){
  if(!await voucherStaff(request.cookies.get(voucherStaffCookie)?.value,business))return go("staff?error=login");
  const email=field("email").toLowerCase();
  if(email.length>254||!emailPattern.test(email))return go("staff?lookup=invalid");
  const response=go("staff?lookup=email");
  response.cookies.set("engine-voucher-lookup",email,{path:root,httpOnly:true,secure:request.nextUrl.protocol==="https:",sameSite:"strict",maxAge:120});
  return response;
 }
 if(action==="redeem"){
  const staff=await voucherStaff(request.cookies.get(voucherStaffCookie)?.value,business);
  if(!staff)return go("staff?error=login");
  if(!codePattern.test(code))return go("staff?error=code");
  const childCode=voucherCode(), childId=randomUUID();
  const [result]=await sql`WITH redeemed AS (
   UPDATE engine_vouchers v SET state='redeemed',redeemed_at=now(),redeemed_by=${staff.employee}
   WHERE v.business=${business} AND v.code=${code} AND v.state='ready'
    AND (v.parent IS NULL OR EXISTS (SELECT 1 FROM engine_vouchers p WHERE p.id=v.parent AND p.state='redeemed'))
   RETURNING *
  ), followup AS (
   INSERT INTO engine_vouchers(id,business,offer,code,title,terms,price,commission,state,parent,customer_email)
   SELECT ${childId},business,offer,${childCode},return_title,return_terms,0,0,'ready',id,customer_email
   FROM redeemed WHERE return_title<>''
   RETURNING customer_email,title
  ) SELECT redeemed.id,followup.customer_email,followup.title FROM redeemed LEFT JOIN followup ON true`;
  if(result?.customer_email) {
   try{await voucherEmail(result.customer_email,result.title,voucherOrigin()+root+"pass?code="+childCode,childId);}
   catch{console.error("Return voucher email failed",childId);}
  }
  return go("staff?code="+code+(result?"&redeemed=1":"&error=state"));
 }
 if(!details?.owner_access)return new Response("Owner access is inactive",{status:403});
 if(!ownerSession(request.cookies.get(cookieName)?.value,business))return new Response("Owner sign-in required",{status:403});
 if(action==="create"||action==="edit"){
  const offer=readVoucherOffer(form);
  if(!offer||(action==="edit"&&!uuidPattern.test(id)))return go("manage?error=fields"+(action==="edit"&&uuidPattern.test(id)?"&edit="+id:"")+"#offer-form");
  const {title,terms,price,regular_price,image_key,return_title,return_terms}=offer;
  if(action==="edit"){
   await sql`UPDATE engine_voucher_offers SET title=${title},terms=${terms},price=${price},regular_price=${regular_price},image_key=${image_key},return_title=${return_title},return_terms=${return_terms}
    WHERE business=${business} AND id=${id}`;
  }else await sql`INSERT INTO engine_voucher_offers(id,business,title,terms,price,regular_price,image_key,return_title,return_terms)
   VALUES(${randomUUID()},${business},${title},${terms},${price},${regular_price},${image_key},${return_title},${return_terms})`;
 }else if((action==="archive"||action==="resume")&&uuidPattern.test(id)){
  await sql`UPDATE engine_voucher_offers SET active=${action==="resume"} WHERE business=${business} AND id=${id}`;
 }else if(action==="staff-access"){
  const employee=field("employee"),password=field("password");
  if(!form.has("removeAccess")&&(password.length<16||password.length>128))return go("manage?error=fields");
  if(!form.has("removeAccess"))await sql`INSERT INTO engine_voucher_staff(business,employee,access_hash)
   SELECT business,slug,${voucherAccessHash(password)} FROM engine_staff WHERE business=${business} AND slug=${employee} AND active
   ON CONFLICT(business,employee) DO UPDATE SET access_hash=excluded.access_hash`;
  else await sql`DELETE FROM engine_voucher_staff WHERE business=${business} AND employee=${employee}`;
 }else return new Response(null,{status:400});
 return go("manage?saved=1");
}
