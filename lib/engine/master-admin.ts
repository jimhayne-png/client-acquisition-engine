import { createHash, createHmac, randomBytes, scryptSync } from "node:crypto";
import { equal } from "./data";

export const masterEmail = "jim@gratefulconsultinggroup.com";
export const masterCookie = "engine-master-admin";
export const masterPath = "/engine/master-admin";
export const masterSessionSeconds = 3600;

function configuredPassword() {
  const password = process.env.ENGINE_MASTER_ADMIN_PASSWORD ?? "";
  return password.length >= 20 && password.length <= 128 ? password : "";
}

export function masterAdminConfigured() {
  return Boolean(configuredPassword() && (process.env.ENGINE_SESSION_SECRET?.length ?? 0) >= 32);
}

function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export function hashEnginePassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return salt + ":" + scryptSync(password, salt, 64).toString("hex");
}

export function masterCredentialsMatch(email: string, password: string) {
  const configured = configuredPassword();
  return Boolean(configured && password.length <= 128 &&
    equal(digest(password), digest(configured)) && email.toLowerCase() === masterEmail);
}

function signature(expires: string) {
  const secret = process.env.ENGINE_SESSION_SECRET;
  const password = configuredPassword();
  if (!secret || secret.length < 32 || !password) return "";
  return createHmac("sha256", secret)
    .update("master-admin:" + masterEmail + ":" + digest(password) + ":" + expires)
    .digest("base64url");
}

export function makeMasterSession() {
  const expires = String(Math.floor(Date.now() / 1000) + masterSessionSeconds);
  const signed = signature(expires);
  return signed ? expires + "." + signed : "";
}

export function hasMasterSession(value?: string) {
  if (!value || !/^\d+\.[A-Za-z0-9_-]+$/.test(value)) return false;
  const [expires, signed] = value.split(".");
  const expected = signature(expires);
  return Boolean(expected && Number(expires) > Date.now() / 1000 && equal(signed, expected));
}
