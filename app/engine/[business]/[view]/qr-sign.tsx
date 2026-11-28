"use client";

import { useEffect, useRef, useState } from "react";
import { Download, ImagePlus, QrCode } from "lucide-react";
import { letterPdf } from "./sign-pdf";

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

export default function QrSign({ business, employee, name }: { business: string; employee: string; name: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("Scan to connect");
  const [message, setMessage] = useState("Join our VIP Club or tell us about your visit.");
  const [background, setBackground] = useState("#101d35");
  const [font, setFont] = useState("#fff4d6");
  const [photo, setPhoto] = useState("");
  const [notice, setNotice] = useState("");
  const [ready, setReady] = useState(false);
  const qr = "/engine/qr/" + business + "/" + employee;

  useEffect(() => {
    if (!open) return;
    let current = true;
    setReady(false);
    const render = async () => {
      const [code, artwork] = await Promise.all([loadImage(qr + "?inline=1"), photo ? loadImage(photo) : null]);
      if (!current) return;
      const context = canvas.current?.getContext("2d");
      if (!context) return;
      context.setTransform(3, 0, 0, 3, 0, 0);
      context.fillStyle = background;
      context.fillRect(0, 0, 816, 1056);
      context.strokeStyle = font;
      context.globalAlpha = 0.55;
      context.lineWidth = 2;
      context.strokeRect(32, 32, 752, 992);
      context.globalAlpha = 1;
      context.fillStyle = font;
      context.textAlign = "center";
      context.font = "600 31px system-ui";
      context.fillText(name, 408, 112, 680);
      if (artwork) {
        const scale = Math.min(420 / artwork.width, 158 / artwork.height);
        const width = artwork.width * scale;
        context.drawImage(artwork, 408 - width / 2, 141, width, artwork.height * scale);
      }
      context.font = "700 66px Georgia";
      context.fillText(title, 408, artwork ? 388 : 290, 688);
      const top = artwork ? 425 : 344;
      context.fillStyle = "#ffffff";
      context.fillRect(206, top, 404, 404);
      context.imageSmoothingEnabled = false;
      context.drawImage(code, 206, top, 404, 404);
      context.imageSmoothingEnabled = true;
      context.fillStyle = font;
      context.font = "500 31px system-ui";
      const words = message.trim().split(/\s+/);
      let line = "";
      let y = top + 462;
      for (const word of words) {
        if (line && context.measureText(line + " " + word).width > 650) {
          context.fillText(line, 408, y, 650);
          y += 40;
          line = "";
        }
        line += (line ? " " : "") + word;
      }
      context.fillText(line, 408, y, 650);
      context.font = "500 24px system-ui";
      context.fillText("Open your phone camera and scan", 408, 982, 650);
      setReady(true);
    };
    void render().catch(() => { if (current) setNotice("The preview couldn’t load. Try another image or reopen the designer."); });
    return () => { current = false; };
  }, [background, font, message, name, open, photo, qr, title]);

  function save(blob: Blob, extension: string) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${business}-${employee}-qr-sign.${extension}`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <details className="eng-panel eng-sign-studio" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary><QrCode size={19} aria-hidden="true"/> QR sign designer</summary>
    <div className="eng-sign-workspace">
      <div>
        <label>Headline<input value={title} maxLength={45} onChange={event => setTitle(event.target.value)}/></label>
        <label>Message<textarea value={message} maxLength={100} rows={2} onChange={event => setMessage(event.target.value)}/></label>
        <div className="eng-sign-colors">
          <label>Background color<input type="color" value={background} onChange={event => setBackground(event.target.value)}/></label>
          <label>Font color<input type="color" value={font} onChange={event => setFont(event.target.value)}/></label>
        </div>
        <label><ImagePlus size={16} aria-hidden="true"/> Logo or image<input type="file" accept="image/png,image/jpeg,image/webp" onChange={event => {
          const file = event.currentTarget.files?.[0];
          if (!file) return;
          const input = event.currentTarget;
          input.value = "";
          if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 8_000_000) {
            setNotice("Choose a PNG, JPEG, or WebP image under 8 MB.");
            return;
          }
          const reader = new FileReader();
          reader.onload = () => { setPhoto(String(reader.result)); setNotice(""); };
          reader.readAsDataURL(file);
        }}/></label>
        {photo && <button type="button" onClick={() => { setPhoto(""); setNotice(""); }}>Remove image</button>}
        {notice && <p role="status">{notice}</p>}
        <div className="eng-sign-downloads">
          <button type="button" disabled={!ready} onClick={() => canvas.current?.toBlob(blob => { if (blob) save(blob, "png"); }, "image/png")}><Download size={16} aria-hidden="true"/> Download PNG</button>
          <button type="button" disabled={!ready} onClick={() => { if (canvas.current) save(letterPdf(canvas.current), "pdf"); }}><Download size={16} aria-hidden="true"/> Download PDF</button>
        </div>
        <a href={qr}>Download QR only (SVG)</a>
      </div>
      <figure><canvas ref={canvas} width={2448} height={3168} role="img" aria-label="QR sign preview"/><figcaption>US Letter · 8.5 × 11 in</figcaption></figure>
    </div>
  </details>;
}
