export function letterPdf(canvas: HTMLCanvasElement) {
  const encoder = new TextEncoder();
  const jpeg = Uint8Array.from(atob(canvas.toDataURL("image/jpeg", 0.97).split(",")[1]), byte => byte.charCodeAt(0));
  const content = "q 612 0 0 792 0 0 cm /Sign Do Q\n";
  const parts: BlobPart[] = [];
  const offsets: number[] = [];
  let size = 0;

  function append(value: string | Uint8Array<ArrayBuffer>) {
    const bytes = typeof value === "string" ? encoder.encode(value) : value;
    parts.push(bytes);
    size += bytes.byteLength;
  }
  function object(body: string, stream?: Uint8Array<ArrayBuffer>) {
    offsets.push(size);
    append(`${offsets.length} 0 obj\n${body}`);
    if (stream) {
      append("\nstream\n");
      append(stream);
      append("\nendstream");
    }
    append("\nendobj\n");
  }

  append("%PDF-1.4\n");
  object("<< /Type /Catalog /Pages 2 0 R >>");
  object("<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  object("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /XObject << /Sign 4 0 R >> >> /Contents 5 0 R >>");
  object(`<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`, jpeg);
  object(`<< /Length ${content.length} >>`, encoder.encode(content));
  const xref = size;
  append(`xref\n0 ${offsets.length + 1}\n0000000000 65535 f \n`);
  for (const offset of offsets) append(`${String(offset).padStart(10, "0")} 00000 n \n`);
  append(`trailer\n<< /Size ${offsets.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts, { type: "application/pdf" });
}
