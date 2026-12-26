export const CHURCH = "퍼듀한인장로교회";
const BLOG = "Olive Tree", BLOG_HOME = "Olive Tree · Our Daily Bread";

// 화면 제목 + 이름. 「설교」 → 「설교 · 퍼듀한인장로교회」(교회) / 「설교 · Olive Tree」(블로그)
export function brandTitle(title = "", church = false) {
  let t = title.trim();
  if (t === BLOG_HOME || t === BLOG || t === CHURCH || !t) t = "";
  t = t.replace(/ · (Olive Tree|퍼듀한인장로교회)$/, "");
  if (church) return t ? `${t} · ${CHURCH}` : CHURCH;
  return t ? `${t} · ${BLOG}` : title.trim() === CHURCH ? CHURCH : BLOG_HOME;
}

// 카카오톡·페이스북·검색엔진처럼 화면을 그리지 않고 글자만 읽어 가는 방문자
export const PREVIEW_BOT = /kakaotalk-scrap|facebookexternalhit|facebot|twitterbot|slackbot|discordbot|whatsapp|telegrambot|linkedinbot|skypeuripreview|line-poker|googlebot|bingbot|yeti|daum|applebot/i;
