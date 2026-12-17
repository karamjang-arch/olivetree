import { notionSermonById } from "../../../lib/notion";
// 임시 점검용: 설교 상세가 왜 비는지 오류 문구만 돌려준다(내용·비밀값은 내보내지 않음)
export const dynamic = "force-dynamic";
export async function GET(req) {
  const id = new URL(req.url).searchParams.get("id") || "";
  if (!/^[0-9a-f]{32}$/.test(id)) return Response.json({ ok: false, err: "bad id" });
  try { const s = await notionSermonById(id); return Response.json({ ok: true, title: s.title, date: s.date, q: s.questions?.length || 0 }); }
  catch (e) { return Response.json({ ok: false, err: String(e.message).slice(0, 300), stack: String(e.stack || "").split("\n").slice(0, 4).join(" | ") }); }
}
