// 구글 사이트 그림을 대신 받아 준다(구글 사이트 그림만 허용)
export async function GET(req) {
  const u = new URL(req.url).searchParams.get("u") || "";
  let host = "", path = ""; try { const x = new URL(u); host = x.hostname; path = x.pathname; } catch {}
  const ok = /^lh\d+(-us)?\.googleusercontent\.com$/.test(host) || (host === "sites.google.com" && path.startsWith("/sitesv-images"));
  if (!ok) return new Response("bad", { status: 400 });
  const r = await fetch(u);
  if (!r.ok) return new Response(null, { status: 404 });
  return new Response(r.body, { headers: { "Content-Type": r.headers.get("content-type") || "image/png", "Cache-Control": "public, max-age=3600, s-maxage=86400" } });
}
