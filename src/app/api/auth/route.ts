import { NextRequest, NextResponse } from "next/server";
import { authenticated, signIn, signOut } from "@/lib/auth";

const attempts = new Map<string, { count: number; lockedUntil: number }>();

export async function GET() {
  return NextResponse.json({ authenticated: await authenticated() });
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const attempt = attempts.get(ip);
  if (attempt?.lockedUntil && attempt.lockedUntil > Date.now()) {
    return NextResponse.json({ error: "Access temporarily locked." }, { status: 429 });
  }
  const body = await request.json().catch(() => null);
  const code = typeof body?.code === "string" ? body.code : "";
  if (!/^\d{4,12}$/.test(code)) {
    return NextResponse.json({ error: "Enter a valid numerical access code." }, { status: 400 });
  }
  try {
    if (await signIn(code)) {
      attempts.delete(ip);
      return NextResponse.json({ ok: true });
    }
  } catch (error) {
    console.error("Mare authentication configuration error:", error);
    return NextResponse.json({ error: "Authentication is not configured." }, { status: 503 });
  }
  const next = { count: (attempt?.count || 0) + 1, lockedUntil: 0 };
  if (next.count >= 5) next.lockedUntil = Date.now() + 15 * 60 * 1000;
  attempts.set(ip, next);
  return NextResponse.json({ error: "Access code rejected." }, { status: 401 });
}

export async function DELETE() {
  await signOut();
  return NextResponse.json({ ok: true });
}
