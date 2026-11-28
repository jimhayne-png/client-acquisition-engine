import QRCode from "qrcode";
import { database, slugPattern, webUrl } from "@/lib/engine/data";

function xml(text: string) {
 return text.replace(/[&<>"']/g, character => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;",
 })[character]!);
}

export async function GET(request:Request,{params}:{params:Promise<{business:string;employee:string}>}){
 const {business,employee}=await params;
 if(!slugPattern.test(business)||!slugPattern.test(employee))return new Response(null,{status:404});
 if(business!=="demo" || employee!=="guest"){
  const sql=database();
  const [row]=employee==="guest"
   ? await sql`SELECT slug FROM engine_business WHERE slug=${business}`
   : await sql`SELECT slug FROM engine_staff WHERE business=${business} AND slug=${employee} AND active`;
  if(!row)return new Response(null,{status:404});
 }
 const url=new URL(request.url);
 const origin=(business!=="demo" && webUrl(process.env.ENGINE_PUBLIC_URL??""))||url.origin;
 const target = new URL("/engine/"+business+"/"+employee,origin).href;
 const disposition = url.searchParams.has("inline") ? "inline" : "attachment";
 const sign = url.searchParams.get("format") === "sign";
 if (!sign) {
  const png = await QRCode.toBuffer(target, {type:"png",margin:4,scale:16});
  return new Response(Uint8Array.from(png), {headers:{
   "Content-Type":"image/png",
   "Content-Disposition":disposition+'; filename="'+employee+'-qr.png"',
  }});
 }
 const qr=await QRCode.toString(target,{type:"svg",margin:4});
 const text = (key: string, limit: number, fallback = "") =>
  (url.searchParams.get(key)?.replace(/[\u0000-\u001f]/g, " ").trim() || fallback).slice(0, limit);
 const name = text("name", 65);
 const title = text("title", 45, "Scan to connect");
 const subtitle = text("subtitle", 100, "Join our VIP Club or tell us about your visit.");
 const requestedColor = url.searchParams.get("color") ?? "";
 const color = /^#[a-f0-9]{6}$/i.test(requestedColor) ? requestedColor : "#173e8d";
 const line = (value: string, y: number, size: number, weight: number) =>
  `<text x="408" y="${y}" text-anchor="middle" font-family="Arial,sans-serif" font-size="${Math.min(size, 1000 / Math.max(value.length, 1))}" font-weight="${weight}" fill="#152239">${xml(value)}</text>`;
 const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="8.5in" height="11in" viewBox="0 0 816 1056">
  <rect width="816" height="1056" fill="#fff"/>
  <rect x="36" y="36" width="744" height="984" rx="27" fill="none" stroke="${color}" stroke-width="5"/>
  <rect x="92" y="106" width="632" height="12" rx="6" fill="${color}"/>
  ${line(name, 186, 34, 700)}
  ${line(title, 271, 58, 700)}
  ${qr.replace("<svg ", '<svg x="169" y="315" width="478" height="478" ')}
  ${line(subtitle, 852, 27, 500)}
  ${line("Open your phone camera and scan", 925, 22, 500)}
 </svg>`;
 return new Response(svg,{headers:{"Content-Type":"image/svg+xml",
  "Content-Disposition":disposition+'; filename="'+employee+'-qr-sign.svg"'}});
}
