import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDatabase, dbConfigured } from "./db";
import { hashPassword, validPassword, validPasswordHash, verifyPassword } from "./password.mjs";

const sessionCookie = "vipcircle_cms";
const dummyHash = `scrypt:${"0".repeat(32)}:${"0".repeat(128)}`;
const hash = (text) => createHash("sha256").update(text).digest("hex");
const sessionDigest = (token) => hash(`${process.env.CMS_ADMIN_PASSWORD_HASH}:${token}`);

export function emailAddress(value) {
  if (typeof value !== "string") return "";
  const email = value.trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : "";
}

function adminEmail() {
  return emailAddress(process.env.CMS_ADMIN_EMAIL);
}

export function cmsConfigured() {
  return dbConfigured() && Boolean(adminEmail()) && validPasswordHash(process.env.CMS_ADMIN_PASSWORD_HASH);
}

export async function authenticate(emailInput, password) {
  const email = emailAddress(emailInput);
  if (!email || !validPassword(password)) return null;

  const db = await getDatabase();
  const admin = email === adminEmail();
  let passwordHash = process.env.CMS_ADMIN_PASSWORD_HASH;

  if (!admin) {
    const [[staff]] = await db.execute("SELECT password_hash FROM vip_cms_staff WHERE email = ? AND active = TRUE", [email]);
    passwordHash = staff?.password_hash;
  }

  const bucket = hash(passwordHash ? email : "unknown-account");
  await db.execute(`
    INSERT INTO vip_cms_attempts (account_hash, attempts, expires_at)
    VALUES (?, 1, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 15 MINUTE))
    ON DUPLICATE KEY UPDATE
      attempts = IF(expires_at <= UTC_TIMESTAMP(), 1, attempts + 1),
      expires_at = IF(expires_at <= UTC_TIMESTAMP(), DATE_ADD(UTC_TIMESTAMP(), INTERVAL 15 MINUTE), expires_at)
  `, [bucket]);
  const [[limit]] = await db.execute("SELECT attempts FROM vip_cms_attempts WHERE account_hash = ?", [bucket]);
  if (limit.attempts > 10) return null;

  const valid = await verifyPassword(password, passwordHash || dummyHash);
  if (!passwordHash || !valid) return null;

  await db.execute("DELETE FROM vip_cms_attempts WHERE account_hash = ?", [bucket]);
  return { email, role: admin ? "admin" : "staff" };
}

export async function createSession(account) {
  const db = await getDatabase();
  const token = randomBytes(32).toString("base64url");
  await db.execute("DELETE FROM vip_cms_sessions WHERE expires_at <= UTC_TIMESTAMP()");
  await db.execute(
    "INSERT INTO vip_cms_sessions (token_hash, email, role, expires_at) VALUES (?, ?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 8 HOUR))",
    [sessionDigest(token), account.email, account.role],
  );
  (await cookies()).set(sessionCookie, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 8 * 60 * 60,
    path: "/admin",
  });
}

export async function session() {
  if (!cmsConfigured()) return null;
  const token = (await cookies()).get(sessionCookie)?.value;
  if (!token || !/^[\w-]{43}$/.test(token)) return null;

  const db = await getDatabase();
  const [[account]] = await db.execute(`
    SELECT s.email, s.role FROM vip_cms_sessions s
    LEFT JOIN vip_cms_staff u ON u.email = s.email
    WHERE s.token_hash = ? AND s.expires_at > UTC_TIMESTAMP()
      AND ((s.role = 'admin' AND s.email = ?) OR (s.role = 'staff' AND u.active = TRUE))
  `, [sessionDigest(token), adminEmail()]);
  return account ?? null;
}

export async function requireSession(role) {
  const account = await session();
  if (!account) redirect("/admin/login");
  if (role && account.role !== role) redirect("/admin");
  return account;
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(sessionCookie)?.value;
  if (token && dbConfigured()) {
    const db = await getDatabase();
    await db.execute("DELETE FROM vip_cms_sessions WHERE token_hash = ?", [sessionDigest(token)]);
  }
  jar.set(sessionCookie, "", { maxAge: 0, path: "/admin" });
}

export async function listStaff() {
  const db = await getDatabase();
  const [rows] = await db.execute("SELECT email, active FROM vip_cms_staff ORDER BY email");
  return rows;
}

export async function saveStaff(email, password) {
  if (!email || email === adminEmail()) throw new Error("Enter a valid staff email address.");
  const passwordHash = await hashPassword(password);
  const db = await getDatabase();
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    await connection.execute(`
      INSERT INTO vip_cms_staff (email, password_hash) VALUES (?, ?)
      ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), active = TRUE
    `, [email, passwordHash]);
    await connection.execute("DELETE FROM vip_cms_sessions WHERE email = ? AND role = 'staff'", [email]);
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function deactivateStaff(email) {
  const db = await getDatabase();
  await db.execute("UPDATE vip_cms_staff SET active = FALSE WHERE email = ?", [email]);
}
