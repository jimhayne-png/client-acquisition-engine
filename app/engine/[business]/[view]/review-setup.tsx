"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";
import { reviewLink } from "@/lib/engine/review-links";

type ReviewSettings = {
  google: string;
  yelp: string;
};

export function PublicReviewLinks({google, yelp}: Pick<ReviewSettings, "google" | "yelp">) {
  return <>
    {reviewLink(google) && <a className="eng-button" href={reviewLink(google)}>Leave a Google review</a>}
    {reviewLink(yelp) && <a className="eng-button secondary" href={reviewLink(yelp)}>Find us on Yelp</a>}
  </>;
}

export default function ReviewSetup({business, settings, demo = false}: {
  business: string;
  settings: ReviewSettings;
  demo?: boolean;
}) {
  const [preview, setPreview] = useState(settings);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const guestPath = "/engine/" + business + "/guest";
  const qrPath = "/engine/qr/" + business + "/guest";

  function savePreview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const google = String(form.get("google") ?? "").trim();
    const yelp = String(form.get("yelp") ?? "").trim();
    if ((google && !reviewLink(google)) || (yelp && !reviewLink(yelp))) {
      setError("Enter a full HTTPS link for each review destination you want to use.");
      setStatus("");
      return;
    }
    setPreview({google, yelp});
    setError("");
    setStatus("Demo preview updated.");
  }

  async function copyGuestLink() {
    try {
      await navigator.clipboard.writeText(new URL(guestPath, window.location.origin).href);
      setStatus("Guest link copied.");
    } catch {
      setStatus("Open the guest page and copy the address from your browser.");
    }
  }

  return <div className="eng-grid">
    <section className="eng-panel">
      <h2>Set up your review page</h2>
      <p>Paste the review links you want guests to see. In Google Business Profile, choose “Ask for reviews” and copy your link.</p>
      {demo && <p>Try the setup here. Your changes update the preview on this page.</p>}
      <form action="/engine/action" method="post" onSubmit={demo ? savePreview : undefined}>
        <input type="hidden" name="business" value={business}/>
        <input type="hidden" name="action" value="settings"/>
        <label>Google review link<input name="google" type="url" maxLength={2048} defaultValue={settings.google} placeholder="https://g.page/r/…/review"/></label>
        <label>Yelp business listing (optional)<input name="yelp" type="url" maxLength={2048} defaultValue={settings.yelp} placeholder="https://www.yelp.com/biz/…"/></label>
        <button>{demo ? "Update demo preview" : "Save review setup"}</button>
        {error && <p role="alert">{error}</p>}
      </form>
    </section>
    <section className="eng-panel">
      <h2>Guest page preview</h2>
      <p>Guests can send private feedback or use the public links you set up.</p>
      {reviewLink(preview.google) || reviewLink(preview.yelp)
        ? <PublicReviewLinks google={preview.google} yelp={preview.yelp}/>
        : <p>Add a review destination to show a public review button here.</p>}
      <h3>Share your guest page</h3>
      <p>Add the link to your receipts, emails, or tap cards. Print the QR code for in-person visits.</p>
      <p><Link href={guestPath}>Open guest page</Link> · <a href={qrPath}>Download QR code</a></p>
      <button type="button" onClick={copyGuestLink}>Copy guest link</button>
      <p role="status">{status}</p>
    </section>
  </div>;
}
