import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { vipPresetImage } from "./vip-message";

const escaped: Record<string, string> = {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};
const htmlText = (value: string) => value.replace(/[&<>"']/g, char => escaped[char]);
type Attachment = {filename:string; content:string; content_id:string};

export async function vipEmail(title:string, body:string, logo:string, image:string, preset:string, unsubscribe:string, birthday = false) {
 const attachments: Attachment[] = [];
 function embed(data:string, id:string) {
  const parsed = /^data:image\/(png|jpeg);base64,([a-zA-Z0-9+/=]+)$/.exec(data);
  if (!parsed) return "";
  attachments.push({filename:id+"."+parsed[1],content:parsed[2],content_id:id});
  return '<img src="cid:'+id+'" alt="" style="max-width:100%;height:auto;display:block;margin:0 0 16px">';
 }
 const presetImage = vipPresetImage(preset,birthday);
 const artwork = image || (presetImage ? "data:image/jpeg;base64,"+
  (await readFile(join(process.cwd(),"public",presetImage.slice(1)))).toString("base64") : "");
 const html = '<div style="font:16px Arial;max-width:600px;margin:auto">'+embed(logo,"business-logo")+
  embed(artwork,"vip-artwork")+"<h1>"+htmlText(title)+"</h1><p>"+htmlText(body).replace(/\n/g,"<br>")+
  '</p><p><a href="'+htmlText(unsubscribe)+'">Unsubscribe</a></p></div>';
 return {html,attachments};
}

export async function sendVipSms(phone:string, body:string) {
 const {ENGINE_TWILIO_ACCOUNT_SID:account, ENGINE_TWILIO_AUTH_TOKEN:token, ENGINE_TWILIO_MESSAGING_SERVICE_SID:service} = process.env;
 const result = await fetch("https://api.twilio.com/2010-04-01/Accounts/"+account+"/Messages.json",{
  method:"POST",
  headers:{Authorization:"Basic "+Buffer.from(account+":"+token).toString("base64")},
  body:new URLSearchParams({MessagingServiceSid:service??"",To:phone,Body:body}),
  signal:AbortSignal.timeout(12000),
 });
 if (result.ok) return "accepted";
 const error = await result.json().catch(()=>null);
 if (error?.code === 21610) return "opted-out";
 return result.status===429 || result.status===401 || result.status===403 ? "retry" : "failed";
}
