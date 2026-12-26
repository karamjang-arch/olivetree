import { NextResponse } from "next/server";
import { PREVIEW_BOT } from "./lib/brand";

// 교회 주소로 들어오면 교회 화면만 연다. 블로그 주소(vercel.app)는 그대로.
const OK = ["/church", "/sermon", "/intolife", "/honey", "/library", "/gospel", "/blog/recitation", "/settle", "/events", "/embed", "/d6", "/d/", "/api", "/media"];
export function middleware(req) {
  const host = req.headers.get("host") || "";
  if (/vercel\.app$|^localhost|^127\./.test(host)) return NextResponse.next();
  const { pathname } = req.nextUrl;
  if (pathname === "/") return NextResponse.rewrite(new URL("/church", req.url));
  const m = pathname.match(/^\/blog\/p\/([0-9a-f]{32})$/);
  if (m) return NextResponse.rewrite(new URL(`/church/column/${m[1]}`, req.url));
  // 공유 화면 링크의 미리보기(카카오톡 등)는 교회 이름과 그림으로 보여 준다
  if (PREVIEW_BOT.test(req.headers.get("user-agent") || "") && !/^\/(church|api|media)(\/|$)/.test(pathname) && OK.some((p) => pathname === p || pathname.startsWith(p.endsWith("/") ? p : p + "/"))) {
    const u = new URL("/api/share", req.url); u.searchParams.set("p", pathname);
    return NextResponse.rewrite(u);
  }
  if (OK.some((p) => pathname === p || pathname.startsWith(p.endsWith("/") ? p : p + "/"))) return NextResponse.next();
  return NextResponse.redirect(new URL("/church", req.url));
}
export const config = { matcher: ["/((?!_next/|.*\\.[a-zA-Z0-9]+$).*)"] };
