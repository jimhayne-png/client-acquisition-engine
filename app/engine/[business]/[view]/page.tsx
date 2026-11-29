import ContestBoard from "./contest-board";
import OwnerLayout from "../owner-layout";
import { websiteDiscount, websiteDiscountOptions, type WebsiteDiscounts } from "@/lib/engine/website-discounts";
import { websiteOffers } from "@/lib/engine/website-offers";
import { ownerPage, type OwnerPage } from "@/lib/engine/owner-pages";
import VipOfferForm from "./vip-offer-form";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import Link from "next/link";
import { businessDetails, cookieName, database, ownerSession, profilePhoto, staffEditorToken, standings, validStaffEditor, webUrl } from "@/lib/engine/data";
import artwork from "@/lib/engine/artwork.json";
import { FeedbackCopy } from "./guest-tools";
import ReviewSetup, { PublicReviewLinks } from "./review-setup";
import WidgetThemePreview from "./widget-theme-preview";
import WidgetEmbedCode from "./widget-embed-code";
import WidgetActions from "./widget-actions";
import ReferAFriend from "./refer-a-friend";
import QrSign from "./qr-sign";
import MealPledgeStatement from "./meal-pledge-statement";
import { monthlyMealPledges } from "@/lib/engine/meal-pledges";

type Props={params:Promise<{business:string;view:string}>;searchParams:Promise<Record<string,string|undefined>>};
const actionUrl="/engine/action";
const sampleOffers=[
 {title:"A reason to celebrate",detail:"Make your next visit a celebration. Ask about this month’s seasonal special.",url:"",artwork:""},
 {title:"Midweek special",detail:"Make time for a midweek visit and ask about our featured offer.",url:"",artwork:""},
 {title:"Community appreciation",detail:"Celebrating the people who care for our community.",url:"",artwork:"appreciation/healthcare-worker.png"},
];
function Hidden({business,action,employee=""}:{business:string;action:string;employee?:string}){
 return <><input type="hidden" name="business" value={business}/><input type="hidden" name="action" value={action}/>{employee&&<input type="hidden" name="employee" value={employee}/>}</>;
}
function Offers({offers}:{offers:{title:string;detail:string;url:string;artwork:string;label?:string;cadence?:string;discount?:number}[]}){
 return <div className="eng-grid">{offers.map((offer,i)=><article className="eng-panel" key={i}>
  {offer.label&&<p><strong>{offer.label}</strong>{offer.cadence && " · "+offer.cadence}</p>}
  {artwork.includes(offer.artwork)&&
   /* eslint-disable-next-line @next/next/no-img-element */
   <img className="eng-art" src={"/engine-art/"+offer.artwork.replace(/\.png$/, ".webp")} alt=""/>}
  <h2>{offer.title}</h2>{offer.discount && <p className="eng-offer-discount">{offer.discount}% off</p>}{offer.detail&&<p>{offer.detail}</p>}{webUrl(offer.url)?<a className="eng-button" href={webUrl(offer.url)}>View offer details</a>:offer.discount&&<p>Ask the business how to redeem this offer.</p>}
 </article>)}</div>;
}
function widgetEmbedCode(base: string, name: string) {
 const origin = (process.env.ENGINE_PUBLIC_URL || "https://client-acquisition-engine-eta.vercel.app").replace(/\/+$/, "");
 const title = name.replace(/[&<>"']/g, "");
 return `<iframe title="Offers from ${title}" src="${origin}${base}/offers" width="100%" height="720" loading="lazy" style="border:0"></iframe>`;
}
function WebsiteDiscountForm({ slug, discounts, demo = false }: {
 slug: string;
 discounts: WebsiteDiscounts;
 demo?: boolean;
}) {
 const fields = [["holiday", "Holiday"], ["evergreen", "Evergreen"], ["appreciation", "Appreciation"]] as const;
 return <section className="eng-panel" aria-labelledby="website-discounts-heading">
  <h2 id="website-discounts-heading">Website offer discounts</h2>
  <p>Choose the discount shown on each rotating offer in your website widget.</p>
  <form action={demo ? "/engine/demo/owner-acquisition" : actionUrl} method={demo ? "get" : "post"}>
   {!demo && <Hidden business={slug} action="website-discounts"/>}
   <div className="eng-grid">{fields.map(([key, label]) =>
    <label key={key}>{label}<select name={key} defaultValue={discounts[key] ?? ""} required>
     <option value="" disabled>Choose a discount</option>
     {websiteDiscountOptions.map(percent => <option key={percent} value={percent}>{percent}% off</option>)}
    </select></label>)}</div>
   <button>{demo ? "Preview discounts" : "Save discounts"}</button>
  </form>
 </section>;
}
function VipSignup({slug, employee = "", name, cashier = false, demo = false}: {slug:string;employee?:string;name:string;cashier?:boolean;demo?:boolean}) {
 return <section className="eng-panel" id="vip"><h2>Join the VIP Club</h2><p>Get weekly offers from {name}.</p>
 <form action={actionUrl} method="post"><Hidden business={slug} employee={employee} action="vip"/>
 {cashier&&<input type="hidden" name="signupSource" value="cashier"/>}
 <fieldset disabled={demo}>
 <label>Name<input name="name" required maxLength={120}/></label><label>Email (required)<input type="email" name="email" required maxLength={200}/></label>
 <label>Mobile number (required)<input type="tel" name="phone" required maxLength={40}/></label>
 <fieldset className="eng-birthday-fields"><legend>Birthday (optional)</legend>
  <p>Share your month and day to get a birthday offer.</p>
  <div className="eng-grid"><label>Month<select name="birthdayMonth"><option value="">Month</option>{["January","February","March","April","May","June","July","August","September","October","November","December"].map((month,index)=><option key={month} value={index+1}>{month}</option>)}</select></label>
  <label>Day<select name="birthdayDay"><option value="">Day</option>{Array.from({length:31},(_,index)=><option key={index+1}>{index+1}</option>)}</select></label></div>
 </fieldset>
 <label className="eng-check"><input type="checkbox" name="optin"/> Email me weekly and birthday VIP offers</label>
 <label className="eng-check"><input type="checkbox" name="smsOptin"/><span>Text me weekly and birthday VIP offers from {name}. <small>Message and data rates may apply. Reply STOP to unsubscribe. Consent is optional and is not required to purchase.</small></span></label>
 <button>Join VIP Club</button></fieldset></form></section>;
}
function PrivateFeedback({slug,employee,restaurant,demo=false}:{slug:string;employee:string;restaurant:boolean;demo?:boolean}){
 return <section className="eng-panel" id="feedback"><h2>Send private feedback</h2><ul>{(restaurant?
 ["How many people were in your party?","What made your service special?","What do you enjoy about coming here?"]:
 ["Which service did you book?","What did your team member do well?","What would make your next visit better?"]).map(x=><li key={x}>{x}</li>)}</ul>
 <form action={actionUrl} method="post"><Hidden business={slug} employee={employee} action="feedback"/><fieldset disabled={demo}><label>Tell us about your visit<textarea name="body" rows={4} required maxLength={2200}/></label><button>Send feedback</button></fieldset></form></section>;
}
function AddEmployee({ slug, demo = false }: {slug: string; demo?: boolean}) {
 return <section className="eng-panel" id="employee-profiles" aria-labelledby="add-employee-heading">
  <h3 id="add-employee-heading">Add employee</h3>
  <p>{demo ? "Sample form. Sign in to your business to save employee profiles." : "Give each employee a profile and a QR link that credits their contest activity."}</p>
  <form className="eng-grid" action={demo ? undefined : actionUrl} method={demo ? "get" : "post"}>
   {!demo && <Hidden business={slug} action="staff-add"/>}
   <label>Employee name<input name="name" required maxLength={120}/></label>
   <label>Staff email<input name="email" type="email" required maxLength={200}/></label>
   <label>Employee phone number<input name="phone" type="tel" autoComplete="tel" required maxLength={40}/></label>
   <div><button type={demo ? "button" : "submit"} disabled={demo}>Add employee</button></div>
  </form>
 </section>;
}
function GuestActions({review}:{review:boolean}){
 return <nav className="eng-guest-actions" aria-label="Guest actions">
  <a className="eng-button" href="#vip">Join the VIP Club</a>
  {review&&<a href="#reviews">Leave a review</a>}
  <a href="#feedback">Send private feedback</a>
  <a href="#refer">Refer a friend</a>
 </nav>;
}
function Manual() {
 return <section className="eng-panel">
  <h2>Client Acquisition Engine User Manual</h2>
  <p>Set up your website widget, guest QR signs, reviews, VIP offers, birthday campaigns, vouchers, and meal pledges.</p>
  <a className="eng-button" href="/client-acquisition-engine-manual.pdf" download>Download user manual (PDF)</a>
 </section>;
}
function MealSettings({ slug, signup = false, feedback = false, demo = false }: {
 slug: string; signup?: boolean; feedback?: boolean; demo?: boolean;
}) {
 return <section className="eng-panel">
  <h2>Meal pledge settings</h2>
  <p>Choose the customer activities that count toward your monthly Feeding America pledge.</p>
  <form action={actionUrl} method="post">
   <Hidden business={slug} action="meal-settings"/>
   <fieldset disabled={demo}>
    <label className="eng-check"><input name="meal_signup" type="checkbox" defaultChecked={signup}/> Pledge one meal per VIP signup</label>
    <label className="eng-check"><input name="meal_feedback" type="checkbox" defaultChecked={feedback}/> Pledge one meal per private feedback submission</label>
    <button>Save meal pledge settings</button>
   </fieldset>
  </form>
 </section>;
}

function OwnerSection({id, children}: {id: OwnerPage; children: React.ReactNode}) {
 return <section id={id} className="eng-owner-section" aria-labelledby="owner-heading">{children}</section>;
}

function Dashboard({base, counts, contest}: {
 base: string;
 counts: {vip: number; feedback: number; meals: number; staff: number; offers: number};
 contest: string;
}) {
 const metrics = [
  ["VIP signups", counts.vip], ["Private feedback submissions", counts.feedback],
  ["Meals pledged", counts.meals], ["Active employee profiles", counts.staff],
  ["Website offers configured", counts.offers],
 ] as const;
 return <OwnerSection id="dashboard">
  <h2>Business activity</h2>
  <dl className="eng-dashboard-metrics">{metrics.map(([label, value]) =>
   <div className="eng-panel" key={label}><dt>{label}</dt><dd>{value.toLocaleString("en-US")}</dd></div>)}</dl>
  <div className="eng-panel"><h2>Staff contest</h2><p>{contest}</p>
   <Link href={base+"/owner-contest"}>View contest standings</Link></div>
 </OwnerSection>;
}

export default async function EnginePage({params,searchParams}:Props){
 const {business:slug,view}=await params;
 const q=await searchParams;
 const demo=slug==="demo";
 const page=ownerPage(view);
 const active=page?.[0];
 const base="/engine/"+slug;
 if(active==="vouchers")redirect(base+"/vouchers/manage");
 if(demo){
  const demoDiscounts: WebsiteDiscounts = {
   holiday: websiteDiscount(q.holiday) ?? 15,
   evergreen: websiteDiscount(q.evergreen) ?? 10,
   appreciation: websiteDiscount(q.appreciation) ?? 20,
  };
  const publicOffers=websiteOffers("America/Los_Angeles",[],new Date(),demoDiscounts);
  const theme = q.theme === "black" ? "black" : "white";
  if(view==="offers") return <div className="eng-widget-surface eng-widget-page" data-widget-theme={theme}>
   <main className="eng-wrap eng-embed"><h1>Offers from Juniper Kitchen</h1><WidgetActions base={base} google=""/><Offers offers={publicOffers}/></main>
  </div>;
  if(view==="cashier") return <main className="eng-wrap eng-narrow"><h1>Juniper Kitchen</h1><p className="eng-notice">Demo · Sample data</p><VipSignup slug={slug} name="Juniper Kitchen" cashier demo/></main>;
  if(active) return <OwnerLayout base={base} active={active}>
   <p className="eng-notice">Demo · Sample data</p>
   <div className="eng-hero" id="overview"><h1 id="owner-heading">{page?.[1]}</h1><p>Juniper Kitchen</p></div>
   {active === "dashboard" && <Dashboard base={base} counts={{vip:20,feedback:11,meals:31,staff:2,offers:sampleOffers.length}} contest="Sample contest · First place: $100 gift card"/>}
   {active === "vip-offer" && <OwnerSection id="vip-offer"><div className="eng-panel"><h3>Weekly VIP offer</h3><VipOfferForm business={slug} name="Juniper Kitchen" demo/><Link href={base+"/cashier"}>Open cashier signup</Link><p>20 sample VIP signups</p></div></OwnerSection>}
   {active === "birthday" && <OwnerSection id="birthday"><div className="eng-panel"><h3>Birthday offer</h3><p>Send automatically on each member’s birthday using their chosen channels.</p><VipOfferForm business={slug} name="Juniper Kitchen" birthday demo/></div></OwnerSection>}
   {active === "acquisition" && <OwnerSection id="acquisition"><p><Link className="eng-button" href={base+"/guest"}>Preview customer guest page</Link></p><WebsiteDiscountForm slug={slug} discounts={demoDiscounts} demo/><h2>Website offer preview</h2><p>Holiday offers and artwork appear automatically on the seasonal calendar. Evergreen changes at noon and 5:00 p.m. in the business’s time zone.</p><WidgetThemePreview slug={slug} initialTheme={theme} demo><WidgetActions base={base} google=""/><Offers offers={publicOffers}/></WidgetThemePreview><WidgetEmbedCode code={widgetEmbedCode(base,"Juniper Kitchen")} demo/></OwnerSection>}
   {active === "reviews" && <OwnerSection id="reviews"><ReviewSetup business={slug} demo settings={{google:"",yelp:""}}/>
    <QrSign business={slug} employee="guest" name="Juniper Kitchen"/>
    <AddEmployee slug={slug} demo/><div className="eng-panel"><h3>Employee profiles</h3><p>Alex and Jordan each have a dedicated guest link for QR codes and tap cards.</p></div><div className="eng-panel"><h3>Recent private feedback</h3><p>Alex made our birthday dinner feel special.</p></div></OwnerSection>}
   {active === "manual" && <OwnerSection id="manual"><Manual/></OwnerSection>}
   {active === "feeding-america" && <OwnerSection id="feeding-america"><MealSettings slug={slug} demo/>
    <MealPledgeStatement months={[
      {month:"2026-11", vip:20, feedback:11, current:true},
      {month:"2026-10", vip:62, feedback:38, current:false},
    ]}/>
   </OwnerSection>}
   {active === "contest" && <OwnerSection id="contest">
   <p><Link className="eng-button" href={base+"/owner-reviews#employee-profiles"}>Add employee</Link></p>
   <ContestBoard demo timezone="America/Los_Angeles" contest={{starts:"2026-11-23",ends:"2026-11-30",prizes:"First place · $100 gift card"}} rows={[
    {slug:"alex",name:"Alex",vip:8,feedback:6,points:2000,hours:10,score:"200.00"},
    {slug:"jordan",name:"Jordan",vip:12,feedback:5,points:2200,hours:18,score:"122.22"},
   ]}/>
   </OwnerSection>}
  </OwnerLayout>;
  return <main className="eng-wrap eng-guest"><p className="eng-notice">Demo · Sample data</p>
   <div className="eng-hero"><h1>Juniper Kitchen</h1><p>Join the VIP Club or tell us about your visit.</p><GuestActions review/></div>
   <div className="eng-grid eng-guest-forms">
    <VipSignup slug={slug} name="Juniper Kitchen" demo/>
    <div className="eng-guest-stack">
     <section id="reviews" className="eng-panel"><h2>Leave a review</h2><p>On a live guest page, the review button opens the business’s review listing.</p><button disabled>Review on Google · Demo</button></section>
     <PrivateFeedback slug={slug} employee="" restaurant demo/>
    </div>
   </div>
   <div id="refer"><ReferAFriend name="Juniper Kitchen" offersPath={base+"/offers"}/></div>
   <section aria-labelledby="guest-offers"><h2 id="guest-offers">Current offers</h2><Offers offers={publicOffers}/></section>
  </main>;
 }
 const business=await businessDetails(slug);
 if(!business) notFound();
 const sql=database(), jar=await cookies();
 const discounts: WebsiteDiscounts = {
  holiday: websiteDiscount(business.holiday_discount),
  evergreen: websiteDiscount(business.evergreen_discount),
  appreciation: websiteDiscount(business.appreciation_discount),
 };
 if(view==="cashier") return <main className="eng-wrap eng-narrow">
  <h1>{business.name}</h1>
  {q.joined&&<p role="status" className="eng-notice">Thanks for signing up.</p>}
  {q.error&&<p role="alert" className="eng-notice">Check your contact information and birthday, then choose at least one way to receive offers.</p>}
  <VipSignup name={business.name} slug={slug} cashier/>
 </main>;
 if(view==="staff-edit"){
  const employee=typeof q.employee==="string"?q.employee:"", token=typeof q.token==="string"?q.token:"";
  if(!validStaffEditor(token,slug,employee))notFound();
  const [staff]=await sql`SELECT name,bio,request FROM engine_staff WHERE business=${slug} AND slug=${employee} AND active`;
  if(!staff)notFound();
  return <main className="eng-wrap eng-narrow"><section className="eng-panel"><h1>Edit your employee profile</h1>
   {q.saved&&<p role="status">Profile saved.</p>}{q.error&&<p role="alert">Choose a PNG, JPEG or WebP image under 300 KB.</p>}
   <form action={actionUrl} method="post" encType="multipart/form-data"><Hidden business={slug} action="staff-edit" employee={employee}/>
    <input type="hidden" name="token" value={token}/><label>Name<input name="name" defaultValue={staff.name} required/></label>
    <label>Photo<input name="photo" type="file" accept="image/png,image/jpeg,image/webp"/></label>
    <label>About me<textarea name="bio" defaultValue={staff.bio} maxLength={400}/></label>
    <label>Personal feedback request<textarea name="message" defaultValue={staff.request} maxLength={500}/></label><button>Save profile</button></form>
   <Link href={base+"/"+employee}>View guest page</Link></section></main>;
 }

 if(active){
  if(!business.owner_access) return <main className="eng-wrap eng-narrow"><section className="eng-panel">
   <h1>{business.name}</h1><p>Owner access is inactive. Contact your platform administrator to restore access.</p>
  </section></main>;
  if(!ownerSession(jar.get(cookieName)?.value,slug)){
   return <main className="eng-wrap eng-narrow"><section className="eng-panel"><h1>{business.name}</h1><p>Owner sign-in</p>{q.error&&<p role="alert">Check the password and try again.</p>}
   <form action={actionUrl} method="post"><Hidden business={slug} action="login"/><input type="hidden" name="returnPage" value={"owner-"+active}/><label>Password<input type="password" name="password" required autoComplete="current-password"/></label><button>Sign in</button></form></section></main>;
  }
  const [widgetSettings] = active === "acquisition"
   ? await sql`SELECT widget_theme FROM engine_business WHERE slug=${slug}`
   : [];
  const [{contest,rows}, staff, offers, totals, members, feedbackItems, branding, birthdayOffers, mealPledges]=await Promise.all([standings(business),
   sql`SELECT * FROM engine_staff WHERE business=${slug} AND active ORDER BY slot`,
   sql`SELECT * FROM engine_offers WHERE business=${slug} ORDER BY slot`,
   active==="dashboard" ? sql`SELECT (SELECT count(*) FROM engine_vip WHERE business=${slug}) AS vip,
     (SELECT count(*) FROM engine_feedback WHERE business=${slug}) AS feedback,
     (SELECT count(*) FROM engine_vip WHERE business=${slug} AND meal_pledged)+
     (SELECT count(*) FROM engine_feedback WHERE business=${slug} AND meal_pledged) AS meals,
     (now() AT TIME ZONE ${business.timezone})::date::text AS today` : [],
   sql`SELECT name,email,phone,email_opt_in,sms_opt_in FROM engine_vip WHERE business=${slug} ORDER BY created DESC LIMIT 100`,
   sql`SELECT body,employee FROM engine_feedback WHERE business=${slug} ORDER BY created DESC LIMIT 50`,
   (active === "vip-offer" || active === "birthday") ? sql`SELECT vip_logo FROM engine_business WHERE slug=${slug}` : [],
   active === "birthday" ? sql`SELECT title,detail FROM engine_vip_birthday_offer WHERE business=${slug}` : [],
   active === "feeding-america" ? monthlyMealPledges(slug, business.timezone) : []]);
  return <OwnerLayout base={base} active={active}><div className="eng-hero" id="overview"><h1 id="owner-heading">{page?.[1]}</h1><p>{business.name}</p></div>
   {q.saved&&<p role="status" className="eng-notice">Saved.</p>}{q.error&&<p role="alert" className="eng-notice">{q.error==="image"?"Choose a PNG or JPEG under 450 KB.":q.error==="staff-phone"?"Enter a valid employee phone number.":q.error==="staff-limit"?"No employee slots are available.":q.error==="review-links"?"Enter a full HTTPS link for each review destination you want to use.":"Check the form values and try again."}</p>}
   {active === "dashboard" && <Dashboard base={base} counts={{vip:Number(totals[0].vip),feedback:Number(totals[0].feedback),meals:Number(totals[0].meals),staff:staff.length,offers:offers.length}}
     contest={contest && totals[0].today < contest.ends ? "Active contest · "+contest.starts+" through "+contest.ends+" (end date excluded)" : "No active contest"}/>}
   {active === "vip-offer" && <OwnerSection id="vip-offer">
    <div className="eng-grid">
     <div className="eng-panel"><h3>Weekly VIP offer</h3><VipOfferForm business={slug} name={business.name} logo={branding[0]?.vip_logo}/>
      <form action={actionUrl} method="post" encType="multipart/form-data"><Hidden business={slug} action="vip-logo"/>
       <label>Business logo<input type="file" name="logo" accept="image/png,image/jpeg"/></label>
       {branding[0]?.vip_logo&&<label className="eng-check"><input type="checkbox" name="removeLogo"/> Remove saved logo</label>}
       <button>Save logo</button>
      </form></div>
     <div className="eng-panel"><h3>Recent VIP members</h3><p><Link href={base+"/cashier"}>Open cashier signup</Link> on your counter tablet so guests can enter their own details.</p>{members.length?<ul>{members.map(m=><li key={m.email}>{m.name} · {m.email} · {m.phone} · {m.email_opt_in?"Email opted in":"Email off"} · {m.sms_opt_in?"SMS opted in":"SMS off"}</li>)}</ul>:<p>No signups yet.</p>}</div>
    </div>
   </OwnerSection>}
   {active === "birthday" && <OwnerSection id="birthday">
    <div className="eng-panel"><h3>Birthday offer</h3><p>Send automatically on each member’s birthday using their chosen channels.</p>
     {birthdayOffers[0]&&<p>Current offer · {birthdayOffers[0].title}</p>}
     <VipOfferForm business={slug} name={business.name} logo={branding[0]?.vip_logo} birthday/>
     {birthdayOffers[0]&&<form action={actionUrl} method="post"><Hidden business={slug} action="vip-birthday-off"/><button>Turn off birthday offers</button></form>}
    </div>
   </OwnerSection>}
   {active === "acquisition" && <OwnerSection id="acquisition"><p><Link className="eng-button" href={base+"/guest"}>Preview customer guest page</Link></p>
    <WebsiteDiscountForm slug={slug} discounts={discounts}/>
    <h2>Website offer preview</h2><p>Holiday offers and artwork appear automatically on the seasonal calendar. Evergreen changes at noon and 5:00 p.m. in the business’s time zone.</p>
    <WidgetThemePreview slug={slug} initialTheme={widgetSettings?.widget_theme === "black" ? "black" : "white"}>
     <WidgetActions base={base} google={webUrl(business.google_url)}/>
     <Offers offers={websiteOffers(business.timezone,offers.map(({title,detail,url,artwork})=>({title,detail,url,artwork})),new Date(),discounts)}/>
    </WidgetThemePreview>
    <WidgetEmbedCode code={widgetEmbedCode(base,business.name)}/>

    <div className="eng-grid">
     <div className="eng-panel"><h3>Public website offers</h3><p>{offers.length} of 12 offers configured.</p>
   <form action={actionUrl} method="post"><Hidden business={slug} action="offer"/><label>Offer slot<select name="slot">{Array.from({length:12},(_,i)=><option key={i} value={i+1}>{i+1} {offers.find(o=>o.slot===i+1)?.title}</option>)}</select></label><label>Offer name<input name="title" required/></label><label>Offer details<textarea name="detail" required/></label><label>Offer link<input name="url" type="url"/></label><button>Save public offer</button></form></div>

    </div>
   </OwnerSection>}
   {active === "reviews" && <OwnerSection id="reviews">
    <ReviewSetup business={slug} settings={{google:business.google_url??"",yelp:business.yelp_url??""}}/>
    <QrSign business={slug} employee="guest" name={business.name}/>
    <div className="eng-grid">
     <AddEmployee slug={slug}/><div className="eng-panel"><h3>Employee profiles</h3><p>Open an employee’s name and copy the guest page URL from your browser to program their NFC tap card.</p><ul>{staff.map(s=><li key={s.slug}><Link href={base+"/"+s.slug}>{s.name}</Link> · <a href={"/engine/qr/"+slug+"/"+s.slug}>Download QR (PNG)</a> · <Link href={base+"/"+s.slug+"?print=1"}>Print flyer or card</Link> · <Link href={base+"/staff-edit?employee="+s.slug+"&token="+staffEditorToken(slug,s.slug)}>Employee edit link</Link><QrSign business={slug} employee={s.slug} name={business.name + " · " + s.name}/></li>)}</ul>
   <form aria-label="Edit employee profile" className="eng-grid" action={actionUrl} method="post"><Hidden business={slug} action="staff"/><label>Employee slot<select name="slot">{Array.from({length:12},(_,i)=><option key={i} value={i+1}>{i+1} {staff.find(s=>s.slot===i+1)?.name}</option>)}</select></label><label>Name<input name="name" required/></label><label>Staff email<input name="email" type="email" required/></label><label>Photo URL<input name="photo" type="url"/></label><label>Short bio<textarea name="bio"/></label><label>Personal feedback request<textarea name="message"/></label><div><button>Save employee profile</button></div></form></div>
     <div className="eng-panel"><h3>Recent private feedback</h3>{feedbackItems.length?<ul>{feedbackItems.map((f,i)=><li key={i}>{staff.find(s=>s.slug===f.employee)?.name??"Business page"} · {f.body}</li>)}</ul>:<p>No feedback yet.</p>}</div>
    </div>
   </OwnerSection>}
   {active === "manual" && <OwnerSection id="manual"><Manual/></OwnerSection>}
   {active === "feeding-america" && <OwnerSection id="feeding-america">
    <MealSettings slug={slug} signup={business.meal_signup} feedback={business.meal_feedback}/>
    <MealPledgeStatement months={mealPledges}/>
   </OwnerSection>}
   {active === "contest" && <OwnerSection id="contest">
   <p><Link className="eng-button" href={base+"/owner-reviews#employee-profiles"}>Add employee</Link></p>
    <div className="eng-grid">
     <div className="eng-panel"><ContestBoard timezone={business.timezone}
      contest={contest ? {starts:contest.starts,ends:contest.ends,prizes:contest.prizes} : null}
      rows={rows.map(row=>({slug:row.slug,name:row.name,vip:row.vip,feedback:row.feedback,points:row.points,hours:row.hours,score:row.score}))}/>
   <div className="eng-grid"><form action={actionUrl} method="post"><Hidden business={slug} action="contest"/><label>Contest start<input name="date" type="date" required/></label><label>Contest length<select name="cadence"><option value="weekly">Weekly</option><option value="biweekly">Every two weeks</option><option value="monthly">Monthly</option></select></label><label>Prizes by place<textarea name="prizes" required/></label><button>Save contest</button></form>
   <form action={actionUrl} method="post"><Hidden business={slug} action="hours"/><label>Employee<select name="employee" required>{staff.map(s=><option key={s.slug} value={s.slug}>{s.name}</option>)}</select></label><label>Contest week start<input name="date" type="date" required/></label><label>Hours worked<input name="hours" type="number" step=".01" min="0" max="168" required/></label><button>Save hours</button></form></div></div>
    </div>
   </OwnerSection>}
  </OwnerLayout>;
 }
 if(view==="offers"){
  const [rows, [widgetSettings]] = await Promise.all([
   sql`SELECT title,detail,url,artwork FROM engine_offers WHERE business=${slug} ORDER BY slot`,
   sql`SELECT widget_theme FROM engine_business WHERE slug=${slug}`,
  ]);
  const offers=websiteOffers(business.timezone,rows.map(({title,detail,url,artwork})=>({title,detail,url,artwork})),new Date(),discounts);
  return <div className="eng-widget-surface eng-widget-page" data-widget-theme={widgetSettings?.widget_theme === "black" ? "black" : "white"}>
   <main className="eng-wrap eng-embed"><h1>Offers from {business.name}</h1><WidgetActions base={base} google={webUrl(business.google_url)}/><Offers offers={offers}/></main>
  </div>;
 }
 const [staff]=view==="guest"?[]:await sql`SELECT name,bio,photo,request FROM engine_staff WHERE business=${slug} AND slug=${view} AND active`;
 if(view!=="guest"&&!staff)notFound();
 if(q.print&&staff){
  return <main className={"eng-wrap eng-print "+(q.print==="card"?"eng-business-card":"")}><nav className="eng-print-controls"><Link href="?print=flyer">Flyer</Link> · <Link href="?print=card">Business card</Link> · Print from your browser</nav><section className="eng-panel"><h1>{business.name}</h1><h2>Connect with {staff.name}</h2><p>Scan to join our VIP Club or share feedback.</p>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={"/engine/qr/"+slug+"/"+view+"?inline=1"} alt="QR code for employee guest page" width={170} height={170}/>
  </section></main>;
 }
 const visit=jar.get("engine-visit-"+slug)?.value;
 const [feedback]=q.feedback&&visit&&/^[0-9a-f-]{36}$/.test(visit)?await sql`SELECT body FROM engine_feedback WHERE business=${slug} AND visit=${visit}::uuid`:[];
 const hasReview = Boolean(webUrl(business.google_url) || webUrl(business.yelp_url));
 const guestOffers = await sql`SELECT title,detail,url,artwork FROM engine_offers WHERE business=${slug} ORDER BY slot`;
 return <main className="eng-wrap eng-guest"><div className="eng-hero"><h1>{business.name}</h1>{staff&&<p>Connect with {staff.name}</p>}
  {staff&&profilePhoto(staff.photo)&&
   /* eslint-disable-next-line @next/next/no-img-element */
   <img className="eng-profile" src={profilePhoto(staff.photo)} alt=""/>}
  {staff?.bio&&<p>{staff.bio}</p>}{staff?.request&&<p>{staff.request}</p>}<GuestActions review={hasReview}/></div>
  {q.joined&&<p className="eng-notice" role="status">Thanks for joining the VIP Club.</p>}
  {q.error&&<p className="eng-notice" role="alert">Complete the required fields and try again.</p>}
  {business.meal_signup&&<p>One meal is pledged through Feeding America for each qualifying VIP signup.</p>}
  {business.meal_feedback&&<p>One meal is pledged for each qualifying private feedback submission.</p>}
  <div className="eng-grid eng-guest-forms">
   <VipSignup name={business.name} slug={slug} employee={staff?view:""}/>
   <div className="eng-guest-stack">
    {hasReview&&<section id="reviews" className="eng-panel"><h2>Leave a review</h2>{feedback&&<FeedbackCopy text={feedback.body}/>}
     <PublicReviewLinks google={business.google_url??""} yelp={business.yelp_url??""}/>
    </section>}
    <PrivateFeedback slug={slug} employee={staff?view:""} restaurant={business.industry==="restaurant"}/>
   </div>
  </div>
  <div id="refer"><ReferAFriend name={business.name} offersPath={base+"/offers"}/></div>
  <section aria-labelledby="guest-offers"><h2 id="guest-offers">Current offers</h2>
   <Offers offers={websiteOffers(business.timezone,guestOffers.map(({title,detail,url,artwork})=>({title,detail,url,artwork})),new Date(),discounts)}/>
  </section>
 </main>;
}
