"use client";

import { useState } from "react";

export default function ReferAFriend({ name, offersPath }: { name: string; offersPath: string }) {
  const [status, setStatus] = useState("");
  const [fallback, setFallback] = useState("");

  function offerLink() {
    return new URL(offersPath, window.location.origin).href;
  }

  async function copyLink() {
    const link = offerLink();
    try {
      await navigator.clipboard.writeText(link);
      setFallback("");
      setStatus("Link copied. Send it to a friend.");
    } catch {
      setFallback(link);
      setStatus("Select and copy the link below.");
    }
  }

  function emailLink() {
    const subject = encodeURIComponent("Thought you might like " + name);
    const body = encodeURIComponent("I thought you might like " + name + ". Take a look at their current offers: " + offerLink());
    window.location.href = "mailto:?subject=" + subject + "&body=" + body;
  }

  return <section id="refer" className="eng-panel">
    <h2>Refer a friend</h2>
    <p>Send a friend a link to the latest offers from {name}.</p>
    <div className="eng-widget-actions">
      <button type="button" onClick={copyLink}>Copy referral link</button>
      <button type="button" onClick={emailLink}>Send by email</button>
    </div>
    {status && <p role="status">{status}</p>}
    {fallback && <label>Referral link<input readOnly value={fallback} onFocus={event => event.currentTarget.select()}/></label>}
  </section>;
}
