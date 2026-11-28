"use client";

import { useState } from "react";

export default function QrSign({ business, employee, name }: { business: string; employee: string; name: string }) {
  const [title, setTitle] = useState("Scan to connect");
  const [subtitle, setSubtitle] = useState("Join our VIP Club or tell us about your visit.");
  const [color, setColor] = useState("#173e8d");
  const qr = "/engine/qr/" + business + "/" + employee;
  const sign = qr + "?" + new URLSearchParams({format: "sign", name, title, subtitle, color});
  return <details className="eng-panel">
    <summary>Customize QR sign</summary>
    <div className="eng-grid">
      <div>
        <label>Headline<input value={title} maxLength={45} onChange={event => setTitle(event.target.value)}/></label>
        <label>Message<input value={subtitle} maxLength={100} onChange={event => setSubtitle(event.target.value)}/></label>
        <label>Accent color<input type="color" value={color} onChange={event => setColor(event.target.value)}/></label>
        <p><a className="eng-button" href={sign}>Download sign (SVG)</a> <a href={qr}>Download QR only (SVG)</a></p>
        <p><a href={sign + "&inline=1"} target="_blank" rel="noopener noreferrer">Open sign to print</a></p>
      </div>
      {/* SVG is served by the QR download route. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img loading="lazy" width={255} height={330} src={sign + "&inline=1"} alt="Preview of your printable QR sign"/>
    </div>
  </details>;
}
