export async function vipUpload(entry: FormDataEntryValue | null) {
 if (!(entry instanceof File) || !entry.size) return "";
 if (entry.size > 450_000) return null;
 const bytes = Buffer.from(await entry.arrayBuffer());
 const type = bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])) ? "png" :
  bytes[0]===255 && bytes[1]===216 && bytes[2]===255 ? "jpeg" : "";
 return type && entry.type === "image/"+type ? "data:image/"+type+";base64,"+bytes.toString("base64") : null;
}
