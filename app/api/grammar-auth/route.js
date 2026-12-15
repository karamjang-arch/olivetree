import { NextResponse } from "next/server";

export async function POST(req) {
  const { password } = await req.json();
  const expected = process.env.GRAMMAR_PASSWORD;
  console.log("GRAMMAR_PASSWORD present:", Boolean(expected));
  if (!expected) return NextResponse.json({ ok: false }, { status: 500 });
  if (password.trim() !== expected.trim()) return NextResponse.json({ ok: false }, { status: 401 });

  const res = NextResponse.json({ ok: true });
  res.cookies.set("grammar_ok", "1", {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
    secure: process.env.NODE_ENV === "production",
  });
  return res;
}
