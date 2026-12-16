// 구글 사이트(미디어팀 관리)의 주보·사고팔고 내용을 가져온다. 메뉴는 교회 웹 것을 쓴다.
import { GSITE } from "./church";

const dec = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ");
async function page(path, rev = 21600) {
  const r = await fetch(`${GSITE}/${path}`, { next: { revalidate: rev } });
  if (!r.ok) throw new Error(`gsite ${path} ${r.status}`);
  return r.text();
}
const imgsOf = (h) => [...h.matchAll(/<img[^>]*src="([^"]+)"/g)].map((m) => dec(m[1]));

// 주보: 본문 그림(로고 제외)
// 구글 사이트 그림 주소는 서명이 붙어 수십 분 뒤 만료된다. 화면에는 순번만 싣고, 그림은 /api/gsimg가 그때그때 새 주소로 받아 온다.
export async function gsBulletin(rev = 21600) {
  try {
    const [b, other] = await Promise.all([page("bulletin", rev), page("advertisement", rev).catch(() => "")]);
    const shared = new Set(imgsOf(other));
    const imgs = [...new Set(imgsOf(b))].filter((u) => !shared.has(u) && /googleusercontent\.com|sites\.google\.com\/sitesv-images/.test(u));
    return imgs.map((u) => u.replace(/=w\d+(-h\d+)?$/, "=w1600"));
  } catch (e) { console.error("bulletin", e.message); return []; }
}

// 사고팔고: 안내 + 글 목록(⭐️로 시작하는 제목 + 다음 칸 본문)
const blockText = (b) => b
  .replace(/<br\s*\/?>/g, "\n").replace(/<\/p>/g, "\n")
  .replace(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/g, (_, h, t) => (h.startsWith("#") || !t.replace(/<[^>]+>/g, "").trim()) ? t : `[[${dec(h).replace(/^https:\/\/www\.google\.com\/url\?q=([^&]+).*$/, (_, q) => decodeURIComponent(q))}|${t.replace(/<[^>]+>/g, "")}]]`)
  .replace(/<[^>]+>/g, "").split("\n").map((l) => dec(l).replace(/\s+/g, " ").trim()).filter(Boolean);
export async function gsMarket() {
  try {
    const h = await page("advertisement");
    const blocks = [...h.matchAll(/<div class="[^"]*tyJCtd[^"]*"[^>]*>([\s\S]*?)<\/div><\/div><\/div>/g)].map((m) => blockText(m[1]));
    const intro = blocks[1] || [];
    const posts = [];
    for (let i = 2; i < blocks.length; i++) {
      const head = blocks[i].join(" ");
      if (head.includes("⭐")) { posts.push({ title: head.replace(/\[\[[^\]]*\]\]/g, (m) => m.replace(/^\[\[[^|]*\|/, "").replace(/\]\]$/, "")).replace(/⭐️?/g, "").replace(/\s*\/\s*/g, "/").replace(/\[\s*/g, "[").replace(/\s*\]/g, "]").trim(), body: blocks[i + 1] || [] }); i++; }
      else if (/Korean Presbyterian Church/.test(head)) break;
    }
    return { intro, posts };
  } catch (e) { console.error("market", e.message); return { intro: [], posts: [] }; }
}
