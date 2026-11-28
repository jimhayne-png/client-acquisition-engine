import {database,equal,unsubscribeToken,slugPattern,emailPattern} from "@/lib/engine/data";
function params(request:Request){
 const q=new URL(request.url).searchParams;
 const business=q.get("business")??"",email=q.get("email")??"",token=q.get("token")??"";
 return slugPattern.test(business)&&emailPattern.test(email)&&email.length<=200&&equal(token,unsubscribeToken(business,email))?{business,email}:null;
}
export async function GET(request:Request){
 if(!params(request))return new Response("Invalid unsubscribe link",{status:400});
 return new Response('<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>Unsubscribe from VIP email</title><h1>Unsubscribe from VIP email</h1><form method="post"><button>Unsubscribe</button></form></html>',{headers:{"Content-Type":"text/html; charset=utf-8","Referrer-Policy":"no-referrer"}});
}
export async function POST(request:Request){
 const valid=params(request);
 if(!valid)return new Response("Invalid unsubscribe link",{status:400});
 const sql=database();
 await sql`UPDATE engine_vip SET email_opt_in=false WHERE business=${valid.business} AND email=${valid.email}`;
 return new Response("You have unsubscribed from VIP offers.");
}
