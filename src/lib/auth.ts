import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getDb, toPlain, AdminUserRecord } from "@/lib/db";

export const ADMIN_COOKIE_NAME = "marij_admin_session";
const SESSION_TTL_DAYS = 7;

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

export function createAdminSession(adminId: number): { token: string; expiresAt: string } {
  const db = getDb();
  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date();
  expires.setDate(expires.getDate() + SESSION_TTL_DAYS);
  const expiresAt = expires.toISOString();
  db.prepare(
    "INSERT INTO admin_sessions (token, admin_id, expires_at) VALUES (?, ?, ?)"
  ).run(token, adminId, expiresAt);
  return { token, expiresAt };
}

export function deleteAdminSession(token: string): void {
  const db = getDb();
  db.prepare("DELETE FROM admin_sessions WHERE token = ?").run(token);
}

export async function getAuthenticatedAdmin(): Promise<{
  id: number;
  email: string;
  name: string;
} | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    if (!token) return null;

    const db = getDb();
    const row = toPlain<{
      token: string;
      expires_at: string;
      id: number;
      email: string;
      name: string;
    }>(
      db
        .prepare(
          `SELECT s.token, s.expires_at, u.id, u.email, u.name
           FROM admin_sessions s
           JOIN admin_users u ON u.id = s.admin_id
           WHERE s.token = ?`
        )
        .get(token)
    );

    if (!row) return null;
    if (new Date(row.expires_at).getTime() <= Date.now()) {
      db.prepare("DELETE FROM admin_sessions WHERE token = ?").run(token);
      return null;
    }

    return { id: row.id, email: row.email, name: row.name };
  } catch {
    return null;
  }
}

export function authenticateAdminCredentials(
  email: string,
  password: string
): { id: number; email: string; name: string } | null {
  const db = getDb();
  const user = toPlain<AdminUserRecord>(
    db
      .prepare("SELECT * FROM admin_users WHERE lower(email) = lower(?)")
      .get(email.trim())
  );
  if (!user) return null;
  if (!verifyPassword(password, user.password_hash)) return null;
  return { id: user.id, email: user.email, name: user.name };
}
