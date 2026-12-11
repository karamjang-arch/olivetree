// 교회 홈페이지(구글 사이트) 주소와 바로가기. 링크를 바꿀 때는 이 파일만 고치면 된다.
export const SITE = "https://www.purduekoreanchurch.org";
export const FORMS = {
  register: "https://docs.google.com/forms/d/e/1FAIpQLSdhJJrDiYqIykNZx7vP6SOETl9LdNvUFUxayEOO1Hv12uGqdA/viewform",
  // 학기마다 바뀜
  discipleship: "https://docs.google.com/forms/d/e/1FAIpQLSdbQ9gH1sA1JjzdMuzVd-oCt53D2pTygZVJad6vE_k2p0GNiw/viewform",
  counsel: "https://calendly.com/karamjang/invitaion",
  prayer: "", // 기도제목 폼을 만들면 여기에
};
// 구글 사이트 페이지 주소(페이지 설정 → 사용자 지정 경로를 이 이름으로)
export const PAGES = {
  sermon: `${SITE}/sermon`,
  intolife: `${SITE}/intolife`,
  column: `${SITE}/column`,
  bulletin: `${SITE}/bulletin`,
  calendar: `${SITE}/calendar`,
  photo: `${SITE}/photo`,
  gallery: `${SITE}/gallery`,
  missionfund: `${SITE}/미션펀드`,
  facility: "https://reserve.purduekoreanchurch.org",
  market: `${SITE}/advertisement`,
  register: `${SITE}/register`,
  settle: `${SITE}/정착정보`,
  discipleship: `${SITE}/양육신청`,
  pastor: `${SITE}/pastor`,
};
// 첫 화면 바로가기 (아이콘: lib 안의 이름)
export const LINKS = [
  { k: "WORSHIP", t: "설교", d: "주일·새벽 말씀", c: "#8a5bb5", i: "play", href: PAGES.sermon },
  { k: "INTO LIFE", t: "인투 라이프", d: "이번 주 소그룹 나눔", c: "#b8875a", i: "book", href: PAGES.intolife },
  { k: "GALLERY", t: "행사 갤러리", d: "이번 달 교회 행사", c: "#e0704f", i: "photo", href: PAGES.gallery },
  { k: "CALENDAR", t: "교회 일정", d: "예배와 모임", c: "#c95b7a", i: "cal", href: PAGES.calendar },
  { k: "NEW FAMILY", t: "등록 안내", d: "처음 오신 분들께", c: "#2f8481", i: "hand", href: PAGES.register },
  { k: "SETTLE", t: "정착 안내", d: "라파예트 생활 정보", c: "#d98a1f", i: "map", href: PAGES.settle },
  { k: "GROW", t: "양육 신청", d: "이번 학기 과정", c: "#4f9a5c", i: "leaf", href: PAGES.discipleship },
  { k: "PASTOR", t: "목양실", d: "기도제목 · 상담·심방", c: "#2f4766", i: "heart", href: PAGES.pastor },
];
