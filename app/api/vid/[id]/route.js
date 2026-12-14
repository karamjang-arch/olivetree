import { hasNotion, notionVideoUrl } from "../../../../lib/notion";

// 노션 본문 동영상: 파일을 대신 내려보내지 않고 새 서명 주소로 넘겨 준다(대용량이라 프록시하지 않음).
// 서명 주소는 1시간 유효하므로 넘김 응답은 30분만 캐시한다.
export async function GET(_req, { params }) {
  const { id } = await params;
  if (!hasNotion() || !/^[0-9a-f]{32}$/.test(id)) return new Response(null, { status: 404 });
  try {
    const url = await notionVideoUrl(id);
    if (!url) return new Response(null, { status: 404 });
    return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "public, max-age=600, s-maxage=1800" } });
  } catch {
    return new Response(null, { status: 404 });
  }
}
