import { NextResponse } from "next/server";

export async function POST(req) {
  console.log("[grammar-auth] request reached API");
  const body = await req.json();
  const rawPassword = body.password;
  const expected = process.env.GRAMMAR_PASSWORD;

  console.log("[grammar-auth] env present:", Boolean(expected));
  console.log("[grammar-auth] env length:", expected != null ? expected.trim().length : "null");
  console.log("[grammar-auth] input type:", typeof rawPassword);
  console.log("[grammar-auth] input length:", rawPassword != null ? String(rawPassword).trim().length : "null");

  if (!expected) return NextResponse.json({ ok: false }, { status: 500 });

  const pw = String(rawPassword ?? "").trim();
  const exp = expected.trim();
  console.log("[grammar-auth] match:", pw === exp);

  if (pw !== exp) return NextResponse.json({ ok: false }, { status: 401 });

  const res = NextResponse.json({ ok: true });
  res.cookies.set("grammar_ok", "1", {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
    secure: process.env.NODE_ENV === "production",
  });
  console.log("[grammar-auth] cookie set, returning ok");
  return res;
}
