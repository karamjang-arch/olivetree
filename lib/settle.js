import { hasNotion, notionSettleAll, notionSettlePost } from "./notion";

export { SETTLE_CATS, settleCat } from "./settle-cats";

// 검증을 마친(공개 체크된) 안내만 노션에서 읽는다
// strict: 노션이 잠깐 실패하면 빈 목록 대신 오류를 던진다. 화면 재생성이 중단되어 직전 화면이 그대로 남는다.
// (빌드 중에는 배포가 막히지 않도록 빈 값으로 넘어간다. 검색·블로그 첫 화면은 기존처럼 빈 값으로 넘어간다.)
const building = () => process.env.NEXT_PHASE === "phase-production-build";
export async function settleAll({ strict = false } = {}) {
  if (!hasNotion()) return [];
  try { return await notionSettleAll(); } catch (e) {
    console.error("settle", e.message);
    if (strict && !building()) throw e;
    return [];
  }
}
export async function settleGet(id, { strict = false } = {}) {
  if (!hasNotion()) return null;
  try { return await notionSettlePost(id); } catch (e) {
    console.error("settlepost", e.message);
    // 404(없는 글)는 그대로 null, 그 밖의 일시 오류는 strict일 때 던진다
    if (strict && !building() && !/Notion 40[04] /.test(e.message)) throw e;
    return null;
  }
}
