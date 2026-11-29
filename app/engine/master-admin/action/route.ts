import { NextRequest, NextResponse } from "next/server";
import { database, slugPattern } from "@/lib/engine/data";
import {
  hashEnginePassword, hasMasterSession, makeMasterSession, masterCookie,
  masterCredentialsMatch, masterPath, masterSessionSeconds,
} from "@/lib/engine/master-admin";

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") !== request.nextUrl.origin) {
    return new Response("Invalid form origin", { status: 403 });
  }
  if (Number(request.headers.get("content-length")) > 4096) {
    return new Response("Form too large", { status: 413 });
  }
  const form = await request.formData();
  const field = (name: string) => String(form.get(name) ?? "");
  const action = field("action");
  const go = (query = "") => NextResponse.redirect(new URL(masterPath + query, request.url), 303);
  const cookie = { httpOnly: true, sameSite: "strict" as const,
    secure: request.nextUrl.protocol === "https:", path: masterPath };

  if (action === "login") {
    if (!masterCredentialsMatch(field("email").trim(), field("password"))) return go("?error=login");
    const session = makeMasterSession();
    if (!session) return new Response("Master admin sign-in is unavailable", { status: 503 });
    const response = go();
    response.cookies.set(masterCookie, session, { ...cookie, maxAge: masterSessionSeconds });
    return response;
  }
  if (!hasMasterSession(request.cookies.get(masterCookie)?.value)) {
    return new Response("Master admin sign-in required", { status: 403 });
  }
  if (action === "logout") {
    const response = go();
    response.cookies.set(masterCookie, "", { ...cookie, maxAge: 0 });
    return response;
  }

  const slug = field("business");
  if (!slugPattern.test(slug) || ["demo", "master-admin", "action", "daily", "qr", "voucher-webhook"].includes(slug)) return go("?error=fields");
  const sql = database();
  if (action === "create") {
    const name = field("name").trim(), industry = field("industry").trim();
    const password = field("password");
    if (!name || name.length > 120 || !industry || industry.length > 120 ||
        password.length < 16 || password.length > 128 || password !== password.trim()) {
      return go("?error=fields");
    }
    const rows = await sql`INSERT INTO engine_business(slug, name, industry, password_hash, access_mode, access_until)
      VALUES (${slug}, ${name}, ${industry}, ${hashEnginePassword(password)}, 'manual', now() + interval '720 hours')
      ON CONFLICT (slug) DO NOTHING RETURNING slug`;
    return go(rows.length ? "?saved=created" : "?error=duplicate");
  }

  if (!["grant", "pause", "ongoing"].includes(action)) return go("?error=fields");
  const version = field("version");
  if (!/^\d{1,10}$/.test(version) || Number(version) > 2147483646) return go("?error=fields");
  const rows = await sql`UPDATE engine_business
    SET access_mode = CASE WHEN ${action} = 'grant' THEN 'manual'
      WHEN ${action} = 'pause' THEN 'paused' ELSE 'ongoing' END,
      access_until = CASE WHEN ${action} = 'grant' THEN
        greatest(now(), access_until) + interval '720 hours'
        WHEN ${action} = 'pause' THEN access_until ELSE NULL END,
      access_version = access_version + 1
    WHERE slug = ${slug} AND access_version = ${Number(version)} RETURNING slug`;
  return go(rows.length ? "?saved=updated" : "?error=changed");
}
