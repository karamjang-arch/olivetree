// 사역 신청(1인 1사역): 화면과 API가 같이 쓴다. 신청을 받는 사역을 늘릴 때는 SERVE_OPEN 에 추가한다.
export const SERVE_DEPTS = ["중고등부", "청년부", "장년부"];
export const SERVE_BAPTISM = ["세례 받음", "아직 받지 않음"]; // 블리스 앙상블은 세례교인만(세례 받음만) 받는다
export const SERVE_INSTR = ["관악기", "현악기"];

// 1인 1사역으로 안내하는 사역들(2027)
export const SERVE_LIST = [
  { t: "주일학교", d: "유아부 · 유치부 · 유초등부 · 중고등부", href: "#apply" },
  { t: "한국학교 교사", href: "#apply" },
  { t: "시온성가대", href: "#apply" },
  { t: "관리부", href: "#apply" },
  { t: "차량 라이드", d: "주일 · 금요 저녁 작은불꽃", href: "#apply" },
  { t: "주일 친교 도우미", isNew: true, href: "#apply" },
  { t: "블리스 앙상블", d: "주일 1부 예배 · 클래식 악기", isNew: true, href: "#bliss" },
];

// 홈페이지에서 신청을 받는 사역
export const SERVE_OPEN = {
  bliss: {
    name: "블리스 앙상블",
    title: "블리스 앙상블 팀원 모집",
    sub: "주일 1부 예배",
    lede: "클래식 악기로 예배를 섬기는(특주 및 예배 순서) 앙상블 팀원을 모집합니다.",
    facts: [["대상", "중고등부, 청년부, 장년부 세례교인"], ["첫 모임", "2027년 1월 31일(주일) 오후 1:30"]],
  },
};

// 공통 신청 폼(블리스 앙상블을 뺀 나머지)에서 고를 수 있는 사역. 노션 「희망 사역」 선택지와 이름이 같아야 한다.
export const SERVE_PICKS = ["주일학교", "한국학교 교사", "시온성가대", "관리부", "차량 라이드", "주일 친교 도우미", "기타"];
export const SERVE_OTHER = "기타"; // 고르면 원하는 사역을 직접 적는 칸이 열린다
