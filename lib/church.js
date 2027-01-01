// 퍼듀교회 웹: 주소·메뉴·바로가기. 링크를 바꿀 때는 이 파일만 고치면 된다.
export const GSITE = "https://sites.google.com/view/purduekoreanchurch"; // 구글 사이트(주보·사고팔고, 미디어팀 관리). 교회 도메인은 새 웹이 쓴다
export const FORMS = {
  register: "/church/register",
  discipleship: "/church/apply/447ef6b3672f8118899cd26bc384d2a8", // 인투 가스펠(일대일 양육·가스펠 스토리) 상시 신청. 학기 과정은 /church/grow 의 과정별 신청하기
  counsel: "https://calendly.com/karamjang/invitaion",
  prayer: "/church/pastor/prayer",
  tip: "https://obsidian-lantana-a33.notion.site/1cbef6b3672f80498d77c62ba942c02c?pvs=105",
};
export const PAGES = {
  home: "/church",
  about: "/church/about",
  sermon: "/sermon",
  intolife: "/intolife",
  family: "/church/family",
  column: "/church/column",
  podcastDawn: "https://www.youtube.com/playlist?list=PLr-FosrncIKTEYp2o8PwifjeImHBiRXkX",
  podcastSunday: "https://www.youtube.com/playlist?list=PLr-FosrncIKQF6n23uJ9XDabql1UdXze5",
  discipleship: "/church/grow",
  honey: "/honey",
  recitation: "/blog/recitation",
  gospel: "/gospel",
  library: "/library",
  bulletin: "/church/bulletin",
  calendar: "/church/calendar",
  gallery: "/events",
  photo: "/church/photo",
  ieum: "/church/ieum",
  serve: "/church/serve",
  missionfund: "/church/mission",
  facility: "https://reserve.purduekoreanchurch.org",
  market: "/church/market",
  register: "/church/welcome",
  settle: "/settle",
  pastor: "/church/pastor",
};
export const MENU = [
  { t: "교회소개", c: "#4c6878", href: PAGES.about, sub: [
    { t: "인사말", href: "/church/about#greeting" }, { t: "예배 안내", href: "/church/about#worship" },
    { t: "연혁·사명", href: "/church/about#history" }, { t: "오시는 길", href: "/church/about#map" } ] },
  { t: "말씀", c: "#8a5bb5", href: PAGES.sermon, sub: [
    { t: "설교", href: PAGES.sermon }, { t: "인투 라이프", href: PAGES.intolife }, { t: "올리브 테이블(가정예배)", href: PAGES.family }, { t: "칼럼", href: PAGES.column },
    { t: "새벽말씀 팟캐스트", href: PAGES.podcastDawn, ext: true }, { t: "주일말씀 팟캐스트", href: PAGES.podcastSunday, ext: true } ] },
  { t: "양육", c: "#4f9a5c", href: PAGES.discipleship, sub: [
    { t: "2027 봄 양육 신청", href: PAGES.discipleship }, { t: "꿀성경 통독", href: PAGES.honey }, { t: "말씀 암송", href: PAGES.recitation },
    { t: "가스펠", href: PAGES.gospel }, { t: "이달의 책", href: PAGES.library } ] },
  { t: "교회생활", c: "#e0704f", href: PAGES.calendar, sub: [
    { t: "교회 일정", href: PAGES.calendar }, { t: "사역 신청", href: PAGES.serve }, { t: "주보", href: PAGES.bulletin }, { t: "행사 갤러리", href: PAGES.gallery },
    { t: "포토앨범", href: PAGES.photo }, { t: "이음(알럼나이)", href: PAGES.ieum }, { t: "미션펀드", href: PAGES.missionfund }, { t: "시설 사용 신청", href: PAGES.facility, ext: true },
    { t: "사고팔고", href: PAGES.market } ] },
  { t: "새가족", c: "#2f8481", href: PAGES.register, sub: [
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
  { k: "PASTOR", t: "목양", d: "기도제목 · 상담·심방", c: "#2f4766", i: "heart", href: PAGES.pastor },
];
export const ALBUMS = [
  { t: "퍼듀교회", d: "교회 행사와 예배", c: "#4c6878", href: "https://photos.app.goo.gl/K47t59XPUNAtWGRFA" },
  { t: "주일학교", d: "Sunday School", c: "#e07a52", href: "https://photos.app.goo.gl/HQFmtWa7Z1o78ivaA" },
  { t: "작은불꽃", d: "학부생", c: "#e3922c", href: "https://photos.app.goo.gl/uZYMQeZDj4TFaCZK7" },
  { t: "실로암", d: "대학원생", c: "#2f8481", href: "https://photos.app.goo.gl/saq8Dem6yefJrirw8" },
  { t: "코너스톤", d: "English Ministry", c: "#2f4766", href: "https://photos.app.goo.gl/11icZSyJghDvS4GQ6" },
  { t: "한국학교", d: "Korean School", c: "#5f8f45", href: "https://photos.app.goo.gl/Lra2qJ6WHAHhbdnN7" },
];

// 교회 홈페이지 칼럼에서 빼는 블로그 시리즈(「교회 홈페이지」 체크와 상관없이 제외)
export const COLUMN_HIDE_SERIES = ["질문 뒤의 질문", "다 정해져 있다면요?"];

// 첫 화면 영상을 기간 동안만 바꾼다. until 날짜까지(그날 포함) 나오고, 다음 날부터 기본 소개 영상으로 저절로 돌아간다.
export const HERO_DEFAULT = { src: "/media/church-intro.mp4", poster: "/media/church-intro.jpg" };
export const HERO_SPECIAL = { src: "/media/walk-in-him-2027.mp4", poster: "/media/walk-in-him-2027.jpg", until: "2027-01-31", full: true }; // full: 위아래를 자르지 않음
// 새해부터는 앞의 「Rooted 2026」 장면(3초)을 뺀 편집본을 튼다. 반복 재생해도 2026 표어가 나오지 않는다.
const HERO_SPECIAL_2027 = { ...HERO_SPECIAL, src: "/media/walk-in-him-2027-b.mp4" };
export const heroOn = (day) => (day > HERO_SPECIAL.until ? HERO_DEFAULT : day >= "2027-01-01" ? HERO_SPECIAL_2027 : HERO_SPECIAL);

// 첫 화면 아래쪽 올해 표어 칸. from 날짜가 되면 저절로 바뀐다(맨 위가 가장 새 표어).
export const THEMES = [
  { from: "2027-01-01", cls: "walk", img: "/media/walk-in-him-bg.webp", kick: "주님과 동행하는", title: "Walk in Him", year: "2027", lines: ["그러므로 너희가 그리스도 예수를 주로 받았으니", "그 안에서 행하되"], en: ["As you therefore have received Christ Jesus the Lord,", "so walk in Him"], ref: "골로새서 2:6" },
  { from: "2026-01-01", cls: "root", kick: "믿음에 굳게 서서", title: "Rooted 2026", lines: ["그 안에 뿌리를 박으며 세움을 받아 교훈을 받은 대로", "믿음에 굳게 서서 감사함을 넘치게 하라"], ref: "골로새서 2:7" },
];
export const themeOn = (day = "") => THEMES.find((t) => day >= t.from) || THEMES[THEMES.length - 1];

// 첫 화면의 기간 한정 영상 카드(누르면 그 자리에서 재생). until 날짜까지(그날 포함) 나온다.
export const REVIEW = { until: "2027-01-31", yt: "HiIa1gBE2V8", img: "/media/rooted-2026-review.webp", kick: "2026 REVIEW", title: "2026 은혜의 발자취", text: "주님 안에 뿌리내리며 함께 걸어온 한 해를 영상으로 돌아봅니다." };
