import { cookies } from "next/headers";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import db from "./db";

const cookieName = "mare_session";

export async function authenticated() {
  const id = (await cookies()).get(cookieName)?.value;
  if (!id) return false;
  return Boolean(db.prepare("SELECT id FROM sessions WHERE id=? AND expires_at>?").get(id, Date.now()));
}

export async function signIn(code: string) {
  const hash = process.env.MARE_ACCESS_CODE_HASH;
  if (!hash) throw new Error("MARE_ACCESS_CODE_HASH is not configured.");
  if (!await bcrypt.compare(code, hash)) return false;
  const id = randomBytes(32).toString("hex");
  const expiresAt = Date.now() + 1000 * 60 * 60 * 24 * 30;
  db.prepare("INSERT INTO sessions (id,expires_at) VALUES (?,?)").run(id, expiresAt);
  (await cookies()).set(cookieName, id, {
    httpOnly: true,
    secure: process.env.MARE_SECURE_COOKIES === "true",
    sameSite: "strict",
    expires: new Date(expiresAt),
    path: "/",
  });
  return true;
}

export async function signOut() {
  const jar = await cookies();
  const id = jar.get(cookieName)?.value;
  if (id) db.prepare("DELETE FROM sessions WHERE id=?").run(id);
  jar.delete(cookieName);
}
