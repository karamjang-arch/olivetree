import { notionPosterUrl } from "../../../../lib/notion";
import { shrink } from "../../../../lib/shrink";
import sharp from "sharp";
export const dynamic = "force-dynamic";
export async function GET(req, { params }) {
  const { id } = await params;
  const q = new URL(req.url).searchParams;
  const ver = /^\d{1,15}$/.test(q.get("v") || "") ? q.get("v") : "";
  const full = q.has("full"); // 행사 상세: 세로판에 얹지 않은 원래 비율
  try {
    const url = await notionPosterUrl(id, ver);
    if (!url) return new Response("not found", { status: 404 });
    const img = await fetch(url);
    if (!img.ok) return new Response("not found", { status: 404 });
    let { body, type } = await shrink(img, full ? 1600 : 900);
    try {
      // 가로 그림은 자르지 않고, 같은 그림을 흐리게 깐 세로판에 얹는다
      const m = await sharp(body).metadata();
      if (!full && m.width > m.height * 1.1) {
        const bg = await sharp(body).resize(900, 1200, { fit: "cover" }).blur(40).modulate({ brightness: 0.8 }).toBuffer();
        body = await sharp(bg).composite([{ input: await sharp(body).resize({ width: 900 }).toBuffer() }]).webp({ quality: 82 }).toBuffer();
        type = "image/webp";
      }
    } catch (e) { console.error("poster wide", e?.message); }
    return new Response(body, { headers: { "Content-Type": type, "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400" } });
  } catch { return new Response("error", { status: 502 }); }
}
