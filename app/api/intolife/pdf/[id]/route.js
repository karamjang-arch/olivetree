import { getSermon, intoLifeList } from "../../../../../lib/content";
import { notionBlockFileUrl } from "../../../../../lib/notion";

export const dynamic = "force-dynamic";

// 주일설교 페이지에 붙은 소그룹 질문지 PDF로 보낸다 (노션 파일 주소는 금방 만료되므로 매번 새로 받음)
export async function GET(_req, { params }) {
  const { id } = await params;
  const list = await intoLifeList();
  if (!list.some((x) => x.id === id)) return new Response("not found", { status: 404 });
  const s = await getSermon(id);
  if (!s?.pdf?.block) return new Response("no pdf", { status: 404 });
  const url = await notionBlockFileUrl(s.pdf.block);
  if (!url) return new Response("no pdf", { status: 404 });
  return Response.redirect(url, 302);
}
