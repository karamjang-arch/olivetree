import { notionPosterUrl } from "../../../../lib/notion";
import { shrink } from "../../../../lib/shrink";
export const dynamic = "force-dynamic";
export async function GET(_r, { params }) {
  const { id } = await params;
  try {
    const url = await notionPosterUrl(id);
    if (!url) return new Response("not found", { status: 404 });
    const img = await fetch(url);
    if (!img.ok) return new Response("not found", { status: 404 });
    const { body, type } = await shrink(img, 900);
    return new Response(body, { headers: { "Content-Type": type, "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400" } });
  } catch { return new Response("error", { status: 502 }); }
}
