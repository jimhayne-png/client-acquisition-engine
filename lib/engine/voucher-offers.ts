export const voucherImages = [
 ["restaurant","Restaurant"],["cafe","Café and bakery"],["spa","Spa and massage"],["hair","Hair salon"],
 ["nails","Nail studio"],["fitness","Fitness"],["auto","Auto detailing"],["pet","Pet grooming"],
 ["photo","Photography"],["retail","Boutique retail"],["cleaning","Home cleaning"],["experience","Local experiences"],
] as const;

export type VoucherOffer = {
 id:string; title:string; terms:string; price:number; regular_price?:number|null; image_key?:string; return_title:string; return_terms:string; active:boolean;
};

export function readVoucherOffer(form:FormData) {
 const field=(key:string)=>String(form.get(key)??"").trim();
 const amount=field("price"),price=Math.round(Number(amount)*100);
 const regular=field("regularPrice"), regular_price=regular?Math.round(Number(regular)*100):null;
 const image_key=field("imageKey");
 if((regular&&(!/^\d{1,4}(\.\d{1,2})?$/.test(regular)||Number(regular_price)<price))||
   (image_key&&!voucherImages.some(([key])=>key===image_key)))return null;
 const title=field("title"),terms=field("terms"),return_title=field("returnTitle"),return_terms=field("returnTerms");
 if(!/^\d{1,4}(\.\d{1,2})?$/.test(amount)||price<50||!title||title.length>100||!terms||terms.length>1200||
   return_title.length>100||return_terms.length>1200||Boolean(return_title)!==Boolean(return_terms))return null;
 return {title,terms,price,regular_price,image_key,return_title,return_terms};
}

export const voucherDemoCookie="engine-voucher-demo";
export const demoEmployees=[{slug:"staff-1",name:"Alex"},{slug:"staff-2",name:"Jordan"}];
export function demoVoucherState(raw?:string) {
 const state:{offers:VoucherOffer[]; enabled:string[]}={
  offers:[{id:"11111111-1111-4111-8111-111111111111",title:"Dinner for two",price:3000,regular_price:4500,image_key:"restaurant",
   terms:"Redeem on weekdays.",return_title:"Free appetizer",return_terms:"With two entrées on a return visit.",active:true}],
  enabled:[],
 };
 try{
  const saved=JSON.parse(raw??"null");
  if(!saved||typeof saved!=="object")return state;
  if(Array.isArray(saved.offers))state.offers=saved.offers.filter((offer:VoucherOffer)=>offer&&typeof offer.id==="string"&&
   typeof offer.title==="string"&&typeof offer.terms==="string"&&typeof offer.return_title==="string"&&
   typeof offer.return_terms==="string"&&Number.isInteger(offer.price)&&typeof offer.active==="boolean");
  if(Array.isArray(saved.enabled))state.enabled=demoEmployees.filter(employee=>saved.enabled.includes(employee.slug)).map(employee=>employee.slug);
 }catch{ /* Start with sample data if the browser has no usable demo state. */ }
 return state;
}
