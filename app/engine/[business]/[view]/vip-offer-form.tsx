"use client";

import { useEffect, useState } from "react";
import { birthdayPresets, vipCustomOffers, vipPresets } from "@/lib/engine/owner-pages";

import { vipContent, vipOfferCopy, vipPresetImage } from "@/lib/engine/vip-message";

export default function VipOfferForm({business, name, logo, birthday = false, demo = false}: {business: string; name: string; logo?: string; birthday?: boolean; demo?: boolean}) {
 const [choice, setChoice] = useState("");
 const [scope, setScope] = useState("");
 const [item, setItem] = useState("");
 const [title, setTitle] = useState("");
 const [detail, setDetail] = useState("");
 const [imageUrl, setImageUrl] = useState("");
 useEffect(() => {
  if (imageUrl) return () => URL.revokeObjectURL(imageUrl);
 }, [imageUrl]);
 const offer = vipOfferCopy(choice, scope, item, title, detail);
 const preview = vipContent(name, offer.title, offer.detail, birthday);
 const artwork = imageUrl || vipPresetImage(choice,birthday);
 const custom = vipCustomOffers[Number(choice.replace("custom-", "")) - 1];

 return <form action="/engine/action" method="post" encType="multipart/form-data" onSubmit={demo ? event => event.preventDefault() : undefined}>
  <input type="hidden" name="action" value={birthday?"vip-birthday":"vip-offer"}/>
  <input type="hidden" name="business" value={business}/>
  {!birthday&&<label>Week start<input name="date" type="date" required/></label>}
  <label>Choose an offer
   <select name="choice" value={choice} onChange={event => {const value=event.target.value; setChoice(value); setScope(value==="free-item"?"item":""); setItem(""); setDetail(""); setTitle(vipCustomOffers[Number(value.replace("custom-", ""))-1] ?? "");}} required>
    <option value="">Select an offer</option>
    <optgroup label="Preset offers">{(birthday?birthdayPresets:vipPresets).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</optgroup>
    {!birthday&&<optgroup label="Custom offers">{vipCustomOffers.map((_, index) => <option key={index} value={"custom-"+(index+1)}>Custom offer {index+1}</option>)}</optgroup>}
   </select>
  </label>
  {custom ? <div key={choice}>
   <label>Offer name<input name="title" value={title} onChange={event=>setTitle(event.target.value)} required maxLength={200}/></label>
   <label>Offer details or restrictions<textarea name="detail" value={detail} onChange={event=>setDetail(event.target.value)} maxLength={800}/></label>
  </div> : choice && <div key={choice}>
   {choice!=="free-item"&&<label>Apply to<select name="scope" value={scope} onChange={event => {setScope(event.target.value); setItem("");}} required>
    <option value="">Select where the offer applies</option><option value="item">One item</option><option value="bill">Whole bill</option>
   </select></label>}
   {scope === "item" && <label>Item name<input name="item" value={item} onChange={event=>setItem(event.target.value)} required maxLength={120}/></label>}
   <label>{choice === "bogo" ? "What does the guest get?" : "Offer details or restrictions"}
    <textarea name="detail" value={detail} onChange={event=>setDetail(event.target.value)} required={choice === "bogo"} maxLength={650}/>
   </label>
  </div>}
  <label>Offer image<input type="file" name="offerImage" accept="image/png,image/jpeg" onChange={event=>{const file=event.target.files?.[0]; setImageUrl(file ? URL.createObjectURL(file) : "");}}/></label>
  <p>PNG or JPEG up to 450 KB. {birthday ? "Leave this empty to use the Happy Birthday banner." : "Presets include artwork if you leave this empty."}</p>
  {choice&&<div className="eng-grid eng-vip-previews">
   <section className="eng-panel"><h4>Email preview</h4>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    {logo&&<img className="eng-vip-logo" src={logo} alt={name}/>}
    <p><strong>Subject</strong> {preview.subject}</p>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    {artwork&&<img className="eng-art" src={artwork} alt={birthday && !imageUrl ? "Happy Birthday!" : "VIP offer artwork"}/>}
    <h4>{offer.title}</h4><p className="eng-lines">{preview.body}</p><p>Unsubscribe</p>
   </section>
   <section className="eng-panel"><h4>SMS preview</h4><p className="eng-lines">{preview.sms}</p></section>
  </div>}
  {demo ? <p>Scheduling is available in your business account.</p> : <button>{birthday?"Save birthday offer":"Schedule VIP offer"}</button>}
 </form>;
}
