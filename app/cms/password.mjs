import { randomBytes, scrypt as derive, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(derive);
const options = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export function validPassword(password) {
  return typeof password === "string" && password.length >= 12 && password.length <= 128;
}

export function validPasswordHash(hash) {
  return typeof hash === "string" && /^scrypt:[a-f0-9]{32}:[a-f0-9]{128}$/.test(hash);
}

export async function hashPassword(password) {
  if (!validPassword(password)) throw new Error("Use a password of 12–128 characters.");
  const salt = randomBytes(16).toString("hex");
  const key = await scrypt(password, salt, 64, options);
  return `scrypt:${salt}:${key.toString("hex")}`;
}

export async function verifyPassword(password, hash) {
  if (!validPassword(password) || !validPasswordHash(hash)) return false;
  const [, salt, key] = hash.split(":");
  return timingSafeEqual(await scrypt(password, salt, 64, options), Buffer.from(key, "hex"));
}
