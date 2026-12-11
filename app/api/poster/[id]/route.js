import { notionPosterUrl } from "../../../../lib/notion";
export const dynamic = "force-dynamic";
export async function GET(_r, { params }) {
  const { id } = await params;
  try {
    const url = await notionPosterUrl(id);
    if (!url) return new Response("not found", { status: 404 });
    const img = await fetch(url);
    return new Response(img.body, { headers: { "Content-Type": img.headers.get("content-type") || "image/jpeg", "Cache-Control": "public, max-age=1800, s-maxage=1800" } });
  } catch { return new Response("error", { status: 502 }); }
}
