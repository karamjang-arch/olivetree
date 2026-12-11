// 퍼듀교회 웹: 주소·메뉴·바로가기. 링크를 바꿀 때는 이 파일만 고치면 된다.
export const GSITE = "https://www.purduekoreanchurch.org"; // 구글 사이트(주보·사고팔고, 미디어팀 관리)
export const FORMS = {
  register: "https://docs.google.com/forms/d/e/1FAIpQLSdhJJrDiYqIykNZx7vP6SOETl9LdNvUFUxayEOO1Hv12uGqdA/viewform",
  discipleship: "https://docs.google.com/forms/d/e/1FAIpQLSdbQ9gH1sA1JjzdMuzVd-oCt53D2pTygZVJad6vE_k2p0GNiw/viewform", // 학기마다 바뀜
  counsel: "https://calendly.com/karamjang/invitaion",
  prayer: "mailto:karam.jang@purduekoreanchurch.org?subject=%EA%B8%B0%EB%8F%84%EC%A0%9C%EB%AA%A9%20%EB%82%98%EB%88%95%EB%8B%88%EB%8B%A4",
  tip: "https://obsidian-lantana-a33.notion.site/1cbef6b3672f80498d77c62ba942c02c?pvs=105",
};
export const PAGES = {
  home: "/church",
  about: "/church/about",
  sermon: "/sermon",
  intolife: "/intolife",
  column: "/church/column",
  podcastDawn: "https://www.youtube.com/playlist?list=PLr-FosrncIKTEYp2o8PwifjeImHBiRXkX",
  podcastSunday: "https://www.youtube.com/playlist?list=PLr-FosrncIKQF6n23uJ9XDabql1UdXze5",
  discipleship: "/church/grow",
  honey: "/honey",
  recitation: "/blog/recitation",
  gospel: "/gospel",
  library: "/library",
  bulletin: `${GSITE}/bulletin`,
  calendar: "https://obsidian-lantana-a33.notion.site/Events-170ef6b3672f806f9843f629e16acea2?pvs=4",
  gallery: "/events",
  photo: "/church/photo",
  missionfund: "/church/mission",
  facility: "https://reserve.purduekoreanchurch.org",
  market: `${GSITE}/advertisement`,
  register: "/church/welcome",
  settle: "/settle",
  pastor: "/church/pastor",
};
export const MENU = [
  { t: "교회소개", href: PAGES.about, sub: [
    { t: "인사말", href: "/church/about#greeting" }, { t: "예배 안내", href: "/church/about#worship" },
    { t: "연혁·사명", href: "/church/about#history" }, { t: "오시는 길", href: "/church/about#map" } ] },
  { t: "말씀", href: PAGES.sermon, sub: [
    { t: "설교", href: PAGES.sermon }, { t: "인투 라이프", href: PAGES.intolife }, { t: "칼럼", href: PAGES.column },
    { t: "새벽말씀 팟캐스트", href: PAGES.podcastDawn, ext: true }, { t: "주일말씀 팟캐스트", href: PAGES.podcastSunday, ext: true } ] },
  { t: "양육", href: PAGES.discipleship, sub: [
    { t: "양육 신청", href: PAGES.discipleship }, { t: "꿀성경 통독", href: PAGES.honey }, { t: "말씀 암송", href: PAGES.recitation },
    { t: "가스펠", href: PAGES.gospel }, { t: "서재", href: PAGES.library } ] },
  { t: "교회생활", href: PAGES.gallery, sub: [
    { t: "주보", href: PAGES.bulletin, ext: true }, { t: "교회 일정", href: PAGES.calendar, ext: true }, { t: "행사 갤러리", href: PAGES.gallery },
    { t: "포토앨범", href: PAGES.photo }, { t: "미션펀드", href: PAGES.missionfund }, { t: "시설 사용 신청", href: PAGES.facility, ext: true },
    { t: "사고팔고", href: PAGES.market, ext: true } ] },
  { t: "새가족", href: PAGES.register, sub: [
    { t: "등록 안내", href: PAGES.register }, { t: "가스펠 스토리", href: PAGES.gospel }, { t: "정착 안내", href: PAGES.settle },
    { t: "정착 꿀팁 제보", href: FORMS.tip, ext: true } ] },
];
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
export const ALBUMS = [
  { t: "퍼듀교회", d: "교회 행사와 예배", c: "#4c6878", href: "https://photos.app.goo.gl/K47t59XPUNAtWGRFA" },
  { t: "주일학교", d: "Sunday School", c: "#e07a52", href: "https://photos.app.goo.gl/HQFmtWa7Z1o78ivaA" },
  { t: "작은불꽃", d: "학부생", c: "#e3922c", href: "https://photos.app.goo.gl/uZYMQeZDj4TFaCZK7" },
  { t: "실로암", d: "대학원생", c: "#2f8481", href: "https://photos.app.goo.gl/saq8Dem6yefJrirw8" },
  { t: "코너스톤", d: "English Ministry", c: "#2f4766", href: "https://photos.app.goo.gl/11icZSyJghDvS4GQ6" },
  { t: "한국학교", d: "Korean School", c: "#5f8f45", href: "https://photos.app.goo.gl/Lra2qJ6WHAHhbdnN7" },
];
