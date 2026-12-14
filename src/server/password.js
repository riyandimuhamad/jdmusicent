import "server-only";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt);
const KEYLEN = 64;
const PREFIX = "scrypt$";

export const MIN_PASSWORD = 8;

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = await scryptAsync(String(password), salt, KEYLEN);
  return `${PREFIX}${salt.toString("base64")}$${hash.toString("base64")}`;
}

/**
 * Checks a password against what is stored.
 * Older rows hold the password as plain text: those still verify (in constant time)
 * and come back with needsRehash so the caller can replace them with a hash.
 */
export async function verifyPassword(password, stored) {
  if (typeof stored !== "string" || !stored) {
    await scryptAsync("dummy", "dummy-salt", KEYLEN); // keep timing similar for unknown users
    return { ok: false, needsRehash: false };
  }
  if (stored.startsWith(PREFIX)) {
    const [saltB64, hashB64] = stored.slice(PREFIX.length).split("$");
    const expected = Buffer.from(hashB64 || "", "base64");
    const actual = await scryptAsync(String(password), Buffer.from(saltB64 || "", "base64"), KEYLEN);
    const ok = expected.length === actual.length && timingSafeEqual(expected, actual);
    return { ok, needsRehash: false };
  }
  await scryptAsync("dummy", "dummy-salt", KEYLEN);
  return { ok: safeEqual(password, stored), needsRehash: true };
}

export function safeEqual(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
}
