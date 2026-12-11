import { NextResponse } from "next/server";

// 교회 주소로 들어오면 교회 화면만 연다. 블로그 주소(vercel.app)는 그대로.
const OK = ["/church", "/sermon", "/intolife", "/honey", "/library", "/gospel", "/blog/recitation", "/settle", "/events", "/embed", "/d6", "/d/", "/api", "/media"];
export function middleware(req) {
  const host = req.headers.get("host") || "";
  if (/vercel\.app$|^localhost|^127\./.test(host)) return NextResponse.next();
  const { pathname } = req.nextUrl;
  if (pathname === "/") return NextResponse.rewrite(new URL("/church", req.url));
  const m = pathname.match(/^\/blog\/p\/([0-9a-f]{32})$/);
  if (m) return NextResponse.rewrite(new URL(`/church/column/${m[1]}`, req.url));
  if (OK.some((p) => pathname === p || pathname.startsWith(p.endsWith("/") ? p : p + "/"))) return NextResponse.next();
  return NextResponse.redirect(new URL("/church", req.url));
}
export const config = { matcher: ["/((?!_next/|.*\\.[a-zA-Z0-9]+$).*)"] };
