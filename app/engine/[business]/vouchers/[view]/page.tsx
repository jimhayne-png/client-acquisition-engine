import OwnerLayout from "../../owner-layout";
import {demoEmployees,demoVoucherState,voucherDemoCookie,voucherImages,type VoucherOffer} from "@/lib/engine/voucher-offers";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import Link from "next/link";
import QRCode from "qrcode";
import { businessDetails,cookieName,database,ownerSession,slugPattern } from "@/lib/engine/data";
import { codePattern,dollars,voucherStaff,voucherStaffCookie } from "@/lib/engine/vouchers";
import Scanner from "./scanner";

type Props={params:Promise<{business:string;view:string}>;searchParams:Promise<Record<string,string|undefined>>};

function Action({name,id}:{name:string;id?:string}){
 return <><input type="hidden" name="action" value={name}/>{id&&<input type="hidden" name="id" value={id}/>}</>;
}

function VoucherPresentation({offer}:{offer:Pick<VoucherOffer,"price"|"regular_price"|"image_key">}){
 const image=voucherImages.find(([key])=>key===offer.image_key);
 const regular=Number(offer.regular_price);
 return <>
  {image&&<VoucherImage image={image}/>}
  <div className="eng-voucher-prices">
   <strong>{dollars(offer.price)} voucher price</strong>
   {regular>offer.price&&<><span>Regular price <s>{dollars(regular)}</s></span><strong className="eng-voucher-savings">Save {dollars(regular-offer.price)}</strong></>}
  </div>
 </>;
}

function VoucherImage({image}:{image:(typeof voucherImages)[number]}){
 // eslint-disable-next-line @next/next/no-img-element
 return <img className="eng-voucher-image" src={"/engine-vouchers/"+image[0]+".jpg"} alt={image[1]} width={600} height={400} loading="lazy"/>;
}

const statuses:Record<string,string>={
 pending:"Awaiting payment confirmation",ready:"Ready to redeem",redeemed:"Redeemed",
 refunded:"Refunded",partially_refunded:"Partially refunded",disputed:"Disputed",unavailable:"Original voucher unavailable",
};

export default async function VoucherPage({params,searchParams}:Props){
 const {business,view}=await params;
 const q=await searchParams;
 if(!slugPattern.test(business)||!["manage","shop","staff","pass"].includes(view))notFound();
 const base="/engine/"+business;
 const root=base+"/vouchers/";
 const action=root+"action";

 const demo=business==="demo";
 const jar=await cookies();
 const demoState=demo?demoVoucherState(jar.get(voucherDemoCookie)?.value):null;
 const details=demo?{name:"Juniper Kitchen",timezone:"America/Los_Angeles"}:await businessDetails(business);
 if(!details)notFound();
 const signedIn=demo||ownerSession(jar.get(cookieName)?.value,business);
 const code=typeof q.code==="string"?q.code.toLowerCase().replace(/[\s-]/g,""):"";
 const sql=demo?null:database();
 const checkoutConfigured=Boolean(process.env.ENGINE_VOUCHER_STRIPE_KEY&&process.env.ENGINE_VOUCHER_WEBHOOK_SECRET&&process.env.ENGINE_PUBLIC_URL);

 if(view==="manage"){
  if("owner_access" in details&&!details.owner_access)return <main className="eng-wrap eng-narrow"><h1>Paid Vouchers</h1><p>Owner access is inactive. Contact your platform administrator to restore access.</p></main>;
  if(!signedIn)return <main className="eng-wrap eng-narrow"><div className="eng-panel"><h1>Paid Vouchers</h1><Link href={base+"/owner-vip-offer"}>Sign in through VIP Weekly Offers</Link></div></main>;
  const [[account],offers,sales,staff]=sql?await Promise.all([
   sql`SELECT commission_bps FROM engine_voucher_accounts WHERE business=${business}`,
   sql`SELECT * FROM engine_voucher_offers WHERE business=${business} ORDER BY active DESC,created_at DESC`,
   sql`SELECT v.title,v.price,v.commission,v.refunded_amount,v.refunded_commission,v.state,
    to_char(v.paid_at AT TIME ZONE ${details.timezone},'Mon DD YYYY HH12:MI AM') AS paid,
    to_char(v.redeemed_at AT TIME ZONE ${details.timezone},'Mon DD YYYY HH12:MI AM') AS redeemed,s.name AS cashier
    FROM engine_vouchers v LEFT JOIN engine_staff s ON v.business=s.business AND v.redeemed_by=s.slug
    WHERE v.business=${business} AND v.state<>'pending' ORDER BY v.created_at DESC LIMIT 100`,
   sql`SELECT s.slug,s.name,(v.employee IS NOT NULL) AS enabled FROM engine_staff s LEFT JOIN engine_voucher_staff v
    ON s.business=v.business AND s.slug=v.employee WHERE s.business=${business} AND s.active ORDER BY s.slot`,
  ]):[
   [{commission_bps:1000}],
   demoState?.offers??[],
   [{title:"Dinner for two",price:3000,commission:300,refunded_amount:0,refunded_commission:0,state:"redeemed",paid:"Nov 27 2026 11:00 AM",redeemed:"Nov 27 2026 05:10 PM",cashier:"Alex"}],
   demoEmployees.map(employee=>({...employee,enabled:demoState?.enabled.includes(employee.slug)})),
  ];
  const editing=(offers as VoucherOffer[]).find(offer=>offer.id===q.edit);
  return <OwnerLayout base={base} active="vouchers">
   <div className="eng-hero"><h1>Vouchers</h1><p>{details.name}</p></div>
   {demo&&<p className="eng-notice">Practice mode. Changes are saved in this browser. Sample sales stay separate from live payments.</p>}
   {q.saved&&<p className="eng-notice" role="status">Saved.</p>}{q.error&&<p className="eng-notice" role="alert">{q.error==="practice-limit"?"Practice storage is full. Try a shorter offer in this preview.":"Check the form fields. Regular price must be at least the voucher price."}</p>}
   <section className="eng-panel"><h2>Checkout and commission</h2>
    <ol>
     <li><a href="#offer-form">Create a voucher</a> with a price and terms.</li>
     <li><Link href={root+"shop"}>Preview the voucher shop</Link> and share its link on your website.</li>
     <li><a href="#scanner-access">Set up staff scanner access</a> so employees can redeem vouchers.</li>
    </ol>
    <p>{demo?"Sample commission: 10%. Payments are disabled in practice mode.":account&&checkoutConfigured?"Platform commission: "+Number(account.commission_bps)/100+"% per paid sale.":"Stripe setup is pending. You can prepare offers now. Customers can purchase once your Stripe account is connected and checkout is configured."}</p>
   </section>
   <div className="eng-grid">
    <section className="eng-panel" id="offer-form">
     <h2>{editing?"Edit voucher":"Create a paid voucher"}</h2>
     <form action={action} method="post"><Action name={editing?"edit":"create"} id={editing?.id}/>
      <label>Offer name<input name="title" required maxLength={100} defaultValue={editing?.title} placeholder="Dinner for two"/></label>
      <label>Sale price (USD)<input name="price" required type="number" min=".50" max="9999.99" step=".01" defaultValue={editing?(editing.price/100).toFixed(2):undefined} placeholder="30.00"/></label>
      <label>Regular price (USD)<input name="regularPrice" type="number" min=".50" max="9999.99" step=".01" defaultValue={editing?.regular_price?(editing.regular_price/100).toFixed(2):undefined} placeholder="45.00"/></label>
      <fieldset className="eng-voucher-gallery"><legend>Voucher image</legend>
       <label className="eng-check"><input type="radio" name="imageKey" value="" defaultChecked={!editing?.image_key}/> No image</label>
       <div className="eng-voucher-image-grid">{voucherImages.map(image=><label key={image[0]}>
        <VoucherImage image={image}/>
        <span className="eng-check"><input type="radio" name="imageKey" value={image[0]} defaultChecked={editing?.image_key===image[0]}/> {image[1]}</span>
       </label>)}</div>
      </fieldset>
      <label>What’s included and redemption terms<textarea name="terms" required maxLength={1200} defaultValue={editing?.terms} placeholder="Two entrées. Redeem on weekdays."/></label>
      <details open={editing?.return_title?true:undefined}><summary>Add an optional return-visit offer</summary>
       <label>Return offer name<input name="returnTitle" maxLength={100} defaultValue={editing?.return_title} placeholder="Free appetizer"/></label>
       <label>Return offer terms<textarea name="returnTerms" maxLength={1200} defaultValue={editing?.return_terms}/></label>
      </details>
      <button>{editing?"Save changes":account&&checkoutConfigured&&!demo?"Publish voucher":"Save voucher"}</button>
      {editing&&<Link href={root+"manage#offer-form"}>Cancel edit</Link>}
     </form>
    </section>
    <section className="eng-panel"><h2>Your vouchers</h2>{offers.length?offers.map(o=><div key={o.id}>
     <h3>{o.title}</h3>
     <VoucherPresentation offer={o as VoucherOffer}/><p>{o.active?(demo?"Practice offer":account&&checkoutConfigured?"For sale":"Saved · Stripe pending"):"Paused"}</p>
     <p className="eng-lines">{o.terms}</p>
     <Link href={root+"manage?edit="+o.id+"#offer-form"}>Edit voucher</Link>
     <form action={action} method="post"><Action name={o.active?"archive":"resume"} id={o.id}/><button>{o.active?"Pause sales":"Resume sales"}</button></form>
    </div>):<p>No offers yet.</p>}</section>
   </div>
   <section className="eng-panel" id="scanner-access"><h2>Staff scanner access</h2>
    <p><Link href={root+"staff"}>Open staff scanner</Link></p>
    {staff.length?<form action={action} method="post"><Action name="staff-access"/>
     <label>Employee<select name="employee" required>{staff.map(s=><option key={s.slug} value={s.slug}>{s.name} ({s.slug}){s.enabled?" · Scanner enabled":""}</option>)}</select></label>
     {!demo&&<label>Scanner password<input name="password" type="password" minLength={16} maxLength={128} autoComplete="new-password"/></label>}
     <p>{demo?"Try granting or removing scanner access for a sample employee.":"Set a password of at least 16 characters. Staff sign in with the employee login shown above and that password."}</p>
     <button>Enable scanner access</button> <button name="removeAccess" value="1" formNoValidate>Remove access</button>
    </form>:<p>Add staff under <Link href={base+"/owner-reviews"}>Review Section</Link>.</p>}
   </section>
   <section className="eng-panel"><h2>Sales, redemptions and commissions</h2>
    {sales.length?<div className="eng-table"><table><thead><tr>{["Voucher","Sale","Commission","Refunded","Commission refunded","Status","Paid","Redeemed","Staff"].map(label=><th key={label}>{label}</th>)}</tr></thead>
    <tbody>{sales.map((sale,index)=><tr key={index}><td>{sale.title}</td><td>{dollars(sale.price)}</td><td>{dollars(sale.commission)}</td>
     <td>{dollars(sale.refunded_amount)}</td><td>{dollars(sale.refunded_commission)}</td><td>{statuses[sale.state]}</td><td>{sale.paid??"—"}</td>
     <td>{sale.redeemed??"—"}</td><td>{sale.cashier??"—"}</td></tr>)}</tbody></table></div>:<p>No sales yet.</p>}
   </section>
  </OwnerLayout>;
 }

 if(view==="shop"){
  const [[account],offers]=sql?await Promise.all([
   sql`SELECT 1 FROM engine_voucher_accounts WHERE business=${business}`,
   sql`SELECT id,title,terms,price,regular_price,image_key,return_title,return_terms FROM engine_voucher_offers WHERE business=${business} AND active ORDER BY created_at DESC`,
  ]):[[],demoState?.offers.filter(offer=>offer.active)??[]];
  return <main className="eng-wrap"><div className="eng-hero"><h1>{details.name} vouchers</h1>{demo&&<Link href={root+"manage"}>Back to Paid Vouchers</Link>}</div>
   {q.error&&<p role="alert" className="eng-notice">Checkout is unavailable for this offer. Please try again later.</p>}
   {!offers.length&&<p>No paid vouchers are available right now.</p>}
   <div className="eng-grid">{offers.map(o=><section className="eng-panel" key={o.id}>
    <h2>{o.title}</h2><VoucherPresentation offer={o as VoucherOffer}/><p className="eng-lines">{o.terms}</p>
    {o.return_title&&<p>After redeeming, unlock {o.return_title}. {o.return_terms}</p>}
    {account&&checkoutConfigured?<form action={action} method="post"><Action name="buy" id={o.id}/><p>Have your email and mobile number ready for checkout.</p><button>Buy voucher</button></form>:<p>{demo?"Practice shop · No payments":"Checkout is currently unavailable."}</p>}
   </section>)}</div>
  </main>;
 }

 if(demo) {
  if(view!=="staff")notFound();
  return <main className="eng-wrap eng-narrow"><section className="eng-panel">
   <Link href={root+"manage#scanner-access"}>Back to Paid Vouchers</Link>
   <h1>Staff voucher scanner</h1><p>Practice mode. On a live business account, staff can scan a voucher, enter its code, or find it by the email used at checkout.</p>
   <p>{demoState?.enabled.length??0} sample employees with scanner access.</p>
  </section></main>;
 }
 if(!sql)notFound();
 if(view==="staff"){
  const staff=await voucherStaff(jar.get(voucherStaffCookie)?.value,business);
  if(!staff){
   return <main className="eng-wrap eng-narrow"><section className="eng-panel"><h1>Staff voucher scanner</h1><p>{details.name}</p>
    {q.error&&<p role="alert">Check your employee login and scanner password.</p>}
    <form action={action} method="post"><Action name="staff-login"/>
     <label>Employee login<input name="employee" autoComplete="username" required placeholder="staff-1"/></label>
     <label>Scanner password<input name="password" type="password" autoComplete="current-password" required maxLength={128}/></label>
     <button>Sign in</button>
    </form></section></main>;
  }
  const lookupEmail=q.lookup==="email"?jar.get("engine-voucher-lookup")?.value:undefined;
  const matches=lookupEmail?await sql`SELECT v.code,v.title,v.price,
   to_char(v.paid_at AT TIME ZONE ${details.timezone},'Mon DD, YYYY') AS purchase_date,
   CASE WHEN v.state='ready' AND v.parent IS NOT NULL AND p.state IS DISTINCT FROM 'redeemed' THEN 'unavailable' ELSE v.state END AS state
   FROM engine_vouchers v LEFT JOIN engine_vouchers p ON p.id=v.parent
   WHERE v.business=${business} AND lower(v.customer_email)=${lookupEmail} AND v.state<>'pending'
   ORDER BY v.paid_at DESC NULLS LAST,v.id LIMIT 25`:[];
  const [pass]=codePattern.test(code)?await sql`SELECT v.title,v.terms,v.price,
   CASE WHEN v.state='ready' AND v.parent IS NOT NULL AND p.state IS DISTINCT FROM 'redeemed' THEN 'unavailable' ELSE v.state END AS state
   FROM engine_vouchers v LEFT JOIN engine_vouchers p ON p.id=v.parent WHERE v.business=${business} AND v.code=${code}`:[];
  return <main className="eng-wrap eng-redemption"><section className="eng-panel">
   <h1>Redeem a voucher</h1><p>{staff.name} · {details.name}</p>
   {q.redeemed&&pass?.state==="redeemed"&&<p role="status" className="eng-notice">Voucher redeemed.</p>}
   {q.error&&<p role="alert" className="eng-notice">This voucher could not be redeemed.</p>}
   {q.code&&!pass&&<p role="status">Voucher not found for this business.</p>}
   {pass&&<div className="eng-panel"><h2>{pass.title}</h2><p>{statuses[pass.state]} · {dollars(pass.price)} paid</p><p className="eng-lines">{pass.terms}</p>
    {pass.state==="ready"&&<form action={action} method="post"><Action name="redeem"/><input type="hidden" name="code" value={code}/><button>Confirm redemption</button></form>}
   </div>}
   <div className="eng-grid eng-redemption-methods">
    <section className="eng-panel"><h2>Scan the voucher</h2><p>Point the tablet camera at the QR code on the customer’s voucher.</p><Scanner lookup={root+"staff"}/></section>
    <section className="eng-panel"><h2>Enter the code</h2><form method="get"><label>Voucher code<input name="code" required maxLength={32} autoComplete="off" autoCapitalize="none" spellCheck={false}/></label><button>Check voucher</button></form></section>
   </div>
   <section className="eng-panel"><h2>Find by buyer email</h2>
    <form method="post" action={action}><Action name="staff-lookup"/><label>Email used at checkout<input name="email" type="email" autoComplete="off" maxLength={254} required/></label><button>Find vouchers</button></form>
    {q.lookup==="invalid"&&<p role="alert">Enter a valid email address.</p>}
    {q.lookup==="email"&&!lookupEmail&&<p role="status">Search again to see matching vouchers.</p>}
    {lookupEmail&&<div role="status">{matches.length?<ul>{matches.map(row=><li key={row.code}><Link href={root+"staff?code="+row.code}>{row.title}</Link> · {statuses[row.state]} · {dollars(row.price)}{row.purchase_date&&" · "+row.purchase_date}</li>)}</ul>:<p>No vouchers found for that email at this business.</p>}</div>}
   </section>
   <form method="post" action={action}><Action name="staff-logout"/><button>Sign out</button></form>
  </section></main>;
 }

 if(!codePattern.test(code))notFound();
 const [pass]=await sql`SELECT v.title,v.terms,v.price,
   CASE WHEN v.state='ready' AND v.parent IS NOT NULL AND p.state IS DISTINCT FROM 'redeemed' THEN 'unavailable' ELSE v.state END AS state,
   r.code AS return_code FROM engine_vouchers v
   LEFT JOIN engine_vouchers p ON p.id=v.parent
   LEFT JOIN engine_vouchers r ON r.parent=v.id
   WHERE v.business=${business} AND v.code=${code}`;
 if(!pass)notFound();
 const qr=pass.state==="ready"?await QRCode.toDataURL(code,{width:290,margin:3}):null;
 return <main className="eng-wrap eng-narrow"><section className="eng-panel"><p>{details.name}</p><h1>{pass.title}</h1>
  <p>{statuses[pass.state]}</p><p className="eng-lines">{pass.terms}</p>
  {qr&&<>
   {/* eslint-disable-next-line @next/next/no-img-element */}
   <img src={qr} alt="Voucher QR code" width={290} height={290}/><p>Manual code <strong>{code.match(/.{1,4}/g)?.join("-")}</strong></p>
   <p>Save this page and show the code at the counter.</p>
  </>}
  {pass.state==="pending"&&<p>Refresh this page after Stripe confirms payment.</p>}
  {pass.state==="redeemed"&&pass.return_code&&<Link href={root+"pass?code="+pass.return_code}>Open your return voucher</Link>}
 </section></main>;
}
