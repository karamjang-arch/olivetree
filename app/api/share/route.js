import { brandTitle, CHURCH } from "../../../lib/brand";

// 교회 주소의 링크를 카카오톡 등에 붙였을 때 읽어 가는 화면(middleware가 미리보기 로봇만 이리로 보낸다).
// 공유 화면의 HTML에서 이름·미리보기 그림·주소만 교회 것으로 바꿔 준다.
const SITE = "https://www.purduekoreanchurch.org";
const SELF = "https://o-live-tree.vercel.app";
const un = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&");
const es = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET(req) {
  const p = new URL(req.url).searchParams.get("p") || "/";
  if (!/^\/[A-Za-z0-9/_\-%.~]*$/.test(p) || p.startsWith("//") || p.startsWith("/api")) return new Response(null, { status: 404 });
  const r = await fetch(SELF + p, { cache: "no-store" });
  let html = await r.text();
  const title = es(brandTitle(un(html.match(/<title>([^<]*)<\/title>/)?.[1] || ""), true));
  const meta = {
    "og:title": title, "og:site_name": CHURCH, "og:url": SITE + p, "og:image": `${SITE}/church/og.jpg`, "og:image:alt": CHURCH,
    "og:image:type": "image/jpeg", "og:image:width": "1200", "og:image:height": "630", "twitter:title": title, "twitter:image": `${SITE}/church/og.jpg`,
  };
  html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${title}</title>`)
    .replace(/<meta (property|name)="((?:og|twitter):[^"]+)" content="[^"]*"/g, (m, k, name) => (meta[name] ? `<meta ${k}="${name}" content="${meta[name]}"` : m));
  return new Response(html, { status: r.status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, s-maxage=600" } });
}
