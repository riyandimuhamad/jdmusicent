import { SignJWT, jwtVerify } from "jose";

/**
 * Signed session tokens for the admin area and the client portal.
 * Shared by proxy.js and the API routes, so it must not import server-only.
 */

export const ADMIN_COOKIE = "jd_admin";
export const PORTAL_COOKIE = "jd_portal";
export const ADMIN_TTL = 60 * 60 * 12; // 12 jam
export const PORTAL_TTL = 60 * 60 * 24 * 7; // 7 hari

// Only ever used by `next dev` without a JWT_SECRET; production refuses to run without one.
const DEV_SECRET = "jd-dev-only-secret-never-used-in-production-0001";

export function getSecret() {
  const s = process.env.JWT_SECRET;
  if (s && s.length >= 32) return new TextEncoder().encode(s);
  if (process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET belum diset atau kurang dari 32 karakter.");
  }
  return new TextEncoder().encode(DEV_SECRET);
}

export async function signToken(claims, ttlSeconds) {
  return new SignJWT(claims)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${ttlSeconds}s`)
    .sign(getSecret());
}

/** Returns the payload when the token is valid and of the expected type, otherwise null. */
export async function verifyToken(token, type) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecret(), { algorithms: ["HS256"] });
    return payload.typ === type ? payload : null;
  } catch {
    return null;
  }
}

export function cookieOptions(maxAge) {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}
