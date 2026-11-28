import crypto from "node:crypto";
import { NextRequest } from "next/server";

/**
 * Demo mode (local development without a secret, or ARRELS_DEMO_MODE=true) only changes what
 * the login page shows. The PIN always comes from ARRELS_ADMIN_PIN (e.g. in .env.local); there
 * is no built-in PIN, so without it auth fails closed (rejects all requests).
 */
export function isDemoAuthEnabled(): boolean {
  if (process.env.ARRELS_DEMO_MODE === "true") return true;
  if (process.env.NODE_ENV === "production") return false;
  return !process.env.ARRELS_ADMIN_PIN;
}

export function getConfiguredAdminPin(): string | null {
  const envPin = (process.env.ARRELS_ADMIN_PIN || "").trim();
  if (envPin.length > 0) return envPin;
  return null;
}

function timingSafeEqualStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function isAuthorizedAdmin(req: NextRequest): boolean {
  const expected = getConfiguredAdminPin();
  if (!expected) return false; // Fail closed in unconfigured production

  const provided = (
    req.headers.get("x-arrels-admin-pin") ||
    req.nextUrl.searchParams.get("pin") ||
    ""
  ).trim();
  if (!provided) return false;

  return timingSafeEqualStr(provided, expected);
}
