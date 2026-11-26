import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { authenticated } from "@/lib/auth";
import db from "@/lib/db";

export async function GET() {
  if (!await authenticated()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const rows = db.prepare("SELECT * FROM articles ORDER BY updated_at DESC").all();
  return NextResponse.json(rows);
}

export async function POST(request: NextRequest) {
  if (!await authenticated()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body.title !== "string" || !body.title.trim()) {
    return NextResponse.json({ error: "Article title is required." }, { status: 400 });
  }
  const id = randomUUID();
  db.prepare("INSERT INTO articles (id,title,body,category,citations,status,updated_at) VALUES (?,?,?,?,?,'draft',?)")
    .run(id, body.title.trim().slice(0,200), typeof body.body === "string" ? body.body.slice(0,200000) : "",
      typeof body.category === "string" ? body.category.slice(0,100) : "Uncategorised",
      JSON.stringify(Array.isArray(body.citations) ? body.citations.slice(0,100) : []), Date.now());
  return NextResponse.json({ id });
}

export async function PUT(request: NextRequest) {
  if (!await authenticated()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body.id !== "string" || typeof body.title !== "string" || !body.title.trim()) {
    return NextResponse.json({ error: "Valid article ID and title are required." }, { status: 400 });
  }
  const result = db.prepare("UPDATE articles SET title=?,body=?,category=?,citations=?,status=?,updated_at=? WHERE id=?")
    .run(body.title.trim().slice(0,200), typeof body.body === "string" ? body.body.slice(0,200000) : "",
      typeof body.category === "string" ? body.category.slice(0,100) : "Uncategorised",
      JSON.stringify(Array.isArray(body.citations) ? body.citations.slice(0,100) : []),
      body.status === "published" ? "published" : "draft", Date.now(), body.id);
  if (!result.changes) return NextResponse.json({ error: "Article not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  if (!await authenticated()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Article ID is required." }, { status: 400 });
  db.prepare("DELETE FROM articles WHERE id=?").run(id);
  return NextResponse.json({ ok: true });
}
