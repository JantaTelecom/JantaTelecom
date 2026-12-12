import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";

function getSecret(): string {
  const configured = (
    process.env.SESSION_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_Secret_key
  )?.trim();
  if (configured) return configured;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be configured in production.");
  }
  return "janta-telecom-local-dev-secret-change-in-prod-2026";
}

export const ADMIN_CREDENTIALS = {
  email: process.env.ADMIN_EMAIL || "admin@jantatelecom.in",
  password: process.env.ADMIN_PASSWORD || "Janta@Admin#2026",
};

const CUSTOMER_COOKIE = "jt_customer_session";
const ADMIN_COOKIE = "jt_admin_session";

export interface CustomerSessionPayload {
  customerId: number;
  mobile: string;
  fullName: string;
  exp: number;
}

export interface AdminSessionPayload {
  staffId?: number;
  name?: string;
  email: string;
  role: "admin" | "OWNER" | "STAFF";
  branchId?: string;
  exp: number;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function signToken(payload: object): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

function verifyToken<T extends { exp: number }>(token: string | undefined): T | null {
  if (!token) return null;
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return null;
  const encoded = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  const expectedSig = crypto
    .createHmac("sha256", getSecret())
    .update(encoded)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as T;
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function setCustomerSession(user: {
  customerId: number;
  mobile: string;
  fullName: string;
}): Promise<void> {
  const token = signToken({
    ...user,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  });
  const cookieStore = await cookies();
  cookieStore.set(CUSTOMER_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
}

export async function clearCustomerSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(CUSTOMER_COOKIE);
}

export async function getCustomerSession(): Promise<CustomerSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(CUSTOMER_COOKIE)?.value;
  return verifyToken<CustomerSessionPayload>(token);
}

export async function setAdminSession(
  email: string,
  extra?: { staffId?: number; name?: string; role?: "OWNER" | "STAFF"; branchId?: string }
): Promise<void> {
  const token = signToken({
    email,
    staffId: extra?.staffId,
    name: extra?.name || "Owner Admin",
    role: extra?.role || "OWNER",
    branchId: extra?.branchId || "ALL",
    exp: Date.now() + 24 * 60 * 60 * 1000,
  });
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 24 * 60 * 60,
  });
}

export async function clearAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE);
}

export function getAdminSession(): Promise<AdminSessionPayload | null> {
  return readAdminSession();
}

async function readAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE)?.value;
  const parsed = verifyToken<AdminSessionPayload>(token);
  if (!parsed || !["admin", "OWNER", "STAFF"].includes(parsed.role)) return null;
  return parsed;
}

export function createOrderDocToken(orderId: string): string {
  return signToken({
    orderId,
    scope: "order-doc",
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  });
}

export function verifyOrderDocToken(token: string | null, orderId: string): boolean {
  if (!token) return false;
  const parsed = verifyToken<{ orderId?: string; scope?: string; exp: number }>(token);
  return Boolean(
    parsed && parsed.scope === "order-doc" && parsed.orderId === orderId
  );
}
