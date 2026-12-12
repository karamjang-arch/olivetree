// 행사 신청 양식 공통 값(화면과 API가 같이 쓴다)
export const DEPTS = {
  "생일한상": ["학부생 작은불꽃", "대학원생 실로암", "기타"],
  "기본": ["장년", "대학원생 실로암", "학부생 작은불꽃", "주일학교", "기타"],
};
// 신청 창구가 열려 있는지(마감일 당일까지 받음)
export const applyOpen = (e, today) => Boolean(e?.apply && e.due && today <= e.due);
