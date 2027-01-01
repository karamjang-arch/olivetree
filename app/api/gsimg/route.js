import { gsBulletin } from "../../../lib/gsite";

// 주보 그림 n번째를 구글 사이트에서 새 주소로 받아 전해 준다(서명 주소 만료 대비)
export async function GET(req) {
  const i = parseInt(new URL(req.url).searchParams.get("i") || "0", 10);
  const imgs = await gsBulletin(60);
  const w = parseInt(new URL(req.url).searchParams.get("w") || "0", 10);
  // 화면에는 가벼운 크기로, 눌러서 크게 볼 때만 원래 크기로
  const u = w >= 400 && w <= 1600 && imgs[i] ? imgs[i].replace(/=w1600$/, `=w${w}`) : imgs[i];
  if (!u) return new Response(null, { status: 404 });
  const r = await fetch(u, { cache: "no-store" });
  if (!r.ok) return new Response(null, { status: 502 });
  return new Response(r.body, { headers: { "Content-Type": r.headers.get("content-type") || "image/png", "Cache-Control": "public, max-age=600, s-maxage=21600" } });
}
