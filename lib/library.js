import { missingOrThrow } from "./content";
import { hasNotion, notionLibAll, notionLibPost } from "./notion";

export const COVER = {
  남색: ["#1d3557", "#2c4f7a"], 녹색: ["#2f5d46", "#3f7f5a"], 적갈색: ["#7a2e2a", "#a8473f"],
  황토: ["#7c5a1e", "#a97c2f"], 보라: ["#46386b", "#6a5a9a"], 회청: ["#3c4f5c", "#5b7383"],
};
export const coverOf = (c) => COVER[c] || COVER["남색"];

// 영어판까지 모두. 영어판은 목록에 따로 진열하지 않고 우리말판 화면의 전환 단추로 연다.
export async function libEvery() {
  if (!hasNotion()) return [];
  try { return await notionLibAll(); } catch (e) { console.error("lib", e.message); return []; }
}
// 포스터가 있는 달: public/library/<달>.jpg(이달의 책 화면), <달>-card.jpg(첫 화면 카드 바탕)
const POSTERS = ["2027-01"];
export const posterOf = (b) => (b?.month && POSTERS.includes(b.month) ? { wide: `/library/${b.month}.jpg`, card: `/library/${b.month}-card.jpg` } : null);
export const libAll = async () => (await libEvery()).filter((b) => b.lang !== "en");
// 같은 책의 다른 언어판: 영어판의 「원제」 칸에 우리말판 제목을 적어 짝을 짓는다
export const libPair = (all, b) => (b.lang === "en"
  ? all.find((x) => x.lang !== "en" && x.title === b.original)
  : all.find((x) => x.lang === "en" && x.original === b.title)) || null;
// 교회가 있는 곳(인디애나) 기준 이번 달, "2027-01" 꼴
export const thisMonth = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Indiana/Indianapolis", year: "numeric", month: "2-digit" }).format(new Date()).slice(0, 7);
export async function libGet(id) {
  if (!hasNotion()) return null;
  try { return await notionLibPost(id); } catch (e) { return missingOrThrow(e, "libpost"); }
}
// 이달의 책: 달 순서 목록과 지금 앞세울 책(이번 달 책, 없으면 다가오는 첫 책)
export async function libMonthly() {
  const list = (await libAll()).filter((b) => b.month).sort((a, b) => a.month.localeCompare(b.month));
  const now = thisMonth();
  return { list, now, cur: list.find((b) => b.month === now) || list.find((b) => b.month > now) || list[list.length - 1] || null };
}
