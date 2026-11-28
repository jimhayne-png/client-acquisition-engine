import type Stripe from "stripe";
import { database } from "@/lib/engine/data";
import { uuidPattern, voucherEmail, voucherOrigin, voucherStripe } from "@/lib/engine/vouchers";

export async function POST(request:Request) {
 const secret=process.env.ENGINE_VOUCHER_WEBHOOK_SECRET;
 if(!secret||!process.env.ENGINE_VOUCHER_STRIPE_KEY)return new Response(null,{status:503});
 const signature=request.headers.get("stripe-signature");
 if(!signature)return new Response(null,{status:400});
 const stripe=voucherStripe();
 let event:Stripe.Event;
 const payload=await request.text();
 try{event=stripe.webhooks.constructEvent(payload,signature,secret);}
 catch{
  const platformSecret=process.env.ENGINE_VOUCHER_PLATFORM_WEBHOOK_SECRET;
  if(!platformSecret)return new Response(null,{status:400});
  try{event=stripe.webhooks.constructEvent(payload,signature,platformSecret);}
  catch{return new Response(null,{status:400});}
  if(event.type!=="application_fee.refunded")return new Response(null,{status:200});
 }
 const account=event.account;
 if(!account&&event.type!=="application_fee.refunded")return new Response(null,{status:200});
 const sql=database();
 if(event.type==="checkout.session.completed"||event.type==="checkout.session.async_payment_succeeded"){
  const session=event.data.object;
  const id=session.metadata?.engine_voucher??"";
  if(!uuidPattern.test(id)||session.payment_status!=="paid"||session.currency!=="usd"||typeof session.payment_intent!=="string")return new Response(null,{status:200});
  const [pass]=await sql`UPDATE engine_vouchers SET state=CASE WHEN state='pending' THEN 'ready' ELSE state END,
    stripe_session=${session.id},stripe_payment=${session.payment_intent},customer_email=${session.customer_details?.email??null},paid_at=COALESCE(paid_at,now())
   WHERE id=${id} AND stripe_account=${account} AND price=${session.amount_total}
    AND (stripe_session IS NULL OR stripe_session=${session.id})
   RETURNING business,code,title,customer_email,state`;
  if(pass?.customer_email&&pass.state==="ready") {
   await voucherEmail(pass.customer_email,pass.title,voucherOrigin()+"/engine/"+pass.business+"/vouchers/pass?code="+pass.code,id);
  }
 }else if(event.type==="charge.refunded"||event.type==="charge.dispute.created"){
  const charge=event.type==="charge.refunded"?event.data.object:await stripe.charges.retrieve(
   typeof event.data.object.charge==="string"?event.data.object.charge:event.data.object.charge.id,{},{stripeAccount:account});
  const payment=typeof charge.payment_intent==="string"?charge.payment_intent:charge.payment_intent?.id;
  const id=charge.metadata.engine_voucher??"";
  if(payment&&uuidPattern.test(id))await sql`UPDATE engine_vouchers SET stripe_payment=COALESCE(stripe_payment,${payment}),
    refunded_amount=GREATEST(refunded_amount,${charge.amount_refunded}),
    state=CASE WHEN GREATEST(refunded_amount,${charge.amount_refunded})>=price THEN 'refunded'
     WHEN state='disputed' OR ${event.type==="charge.dispute.created"} THEN 'disputed' ELSE 'partially_refunded' END
   WHERE stripe_account=${account} AND id=${id} AND (stripe_payment IS NULL OR stripe_payment=${payment})`;
 }else if(event.type==="application_fee.refunded"){
  const fee=event.data.object;
  const chargeId=typeof fee.charge==="string"?fee.charge:fee.charge.id;
  const connected=typeof fee.account==="string"?fee.account:fee.account.id;
  const charge=await stripe.charges.retrieve(chargeId,{},{stripeAccount:connected});
  const id=charge.metadata.engine_voucher??"";
  if(uuidPattern.test(id))await sql`UPDATE engine_vouchers SET refunded_commission=GREATEST(refunded_commission,${fee.amount_refunded})
    WHERE id=${id} AND stripe_account=${connected}`;
 }
 return new Response(null,{status:200});
}
