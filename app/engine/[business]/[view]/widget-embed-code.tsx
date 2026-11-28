"use client";

import { useRef, useState } from "react";

export default function WidgetEmbedCode({ code, demo = false }: { code: string; demo?: boolean }) {
  const field = useRef<HTMLTextAreaElement>(null);
  const [status, setStatus] = useState("");

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setStatus("Embed code copied.");
    } catch {
      field.current?.focus();
      field.current?.select();
      setStatus("Code selected. Press Ctrl+C or Command+C to copy.");
    }
  }

  return <section className="eng-panel" aria-labelledby="widget-embed-heading">
    <h2 id="widget-embed-heading">Embed on your website</h2>
    <p>{demo ? "This sample code embeds the Juniper Kitchen demo widget. Your business account generates its own code." :
      "Paste this code into a Custom HTML or Embed block on your website."}</p>
    <label>Embed code<textarea ref={field} rows={4} readOnly value={code} spellCheck={false}/></label>
    <button type="button" onClick={copyCode}>Copy embed code</button>
    <p role="status">{status}</p>
  </section>;
}
