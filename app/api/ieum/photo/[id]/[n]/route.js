import { notionIeumPhotoUrl } from "../../../../../../lib/notion";
import { shrink } from "../../../../../../lib/shrink";
export const dynamic = "force-dynamic";
export async function GET(_r, { params }) {
  const { id, n } = await params;
  if (!/^[0-9a-f]{32}$/.test(id) || !/^[0-2]$/.test(n)) return new Response("not found", { status: 404 });
  try {
    const url = await notionIeumPhotoUrl(id, Number(n));
    if (!url) return new Response("not found", { status: 404 });
    const img = await fetch(url);
    if (!img.ok) return new Response("not found", { status: 404 });
    const { body, type } = await shrink(img, 1200);
    return new Response(body, { headers: { "Content-Type": type, "Cache-Control": "public, max-age=3600, s-maxage=3600" } });
  } catch { return new Response("error", { status: 502 }); }
}
