import { FORMS } from "../../../lib/church";

export const metadata = { title: "등록 안내", robots: { index: false, follow: false } };

const STAGES = [
  { n: 1, name: "방문", en: "Visitor", area: "예배 공동체 (Worship)", who: "방문가족", rows: [["부서", "참여 가능"]] },
  { gate: "등록카드 작성" },
  { n: 2, name: "등록", en: "Member", area: "예배 공동체 (Worship)", who: "멤버가족", rows: [
    ["필수 과정", "웰컴테이블(새가족환영회), 가스펠 스토리(세례 받지 않으신 분)"],
    ["부서·소그룹", "부서 공식 멤버, 구역·인투 과정과 여러 소그룹"],
    ["봉사", "기초 봉사(주일학교 도우미, 안내, 친교 보조, 지역사회 봉사)"]] },
  { gate: "세례·입교 + 본 교회 등록 6개월" },
  { n: 3, name: "양육", en: "Fellow", area: "예배 + 양육 공동체 (Discipleship)", who: "펠로우가족", note: "제직(장년 이상) · 활동교인(실로암 이상) · 세례교인(중고등부 이상)", rows: [
    ["필수 과정", "펠로우테이블(펠로우멤버 축하와 은사 발견 프로그램)"],
    ["양육 과정", "바이블 아카데미, 가스펠 인투 리더십, 퍼듀 생애주기 제자훈련, 제직 세미나"],
    ["소그룹", "부리더 역할(부구역장, 부리더)"],
    ["봉사", "가르치는 사역, 주일학교 정교사 등 팀·부서 멤버와 부리더 사역"]] },
  { gate: "가스펠 인투 리더십 수료 · 항존직(안수집사·권사·장로) 임직" },
  { n: 4, name: "리더십", en: "Leader", area: "예배 + 양육 + 선교 공동체 (Mission)", who: "리더가족", rows: [
    ["소그룹", "소그룹 리더십(부장·팀장)"],
    ["봉사", "중직 사역(부서장, 당회·운영위원회 등), 교회를 대표하는 대외 봉사"]] },
];

export default function Calling() {
  return (
    <main className="ch-wrap cl">
      <header className="cl-head">
        <small>WELCOME · 퍼듀교회에 오신 것을 환영합니다</small>
        <h1>부르심에서 보내심까지</h1>
        <p>하나님은 먼저 우리를 부르셨고, 그 부르심 안에서 한 가족으로 자라 가게 하십니다. 퍼듀교회는 그 길을 네 걸음으로 함께 걷습니다. 어느 자리에서 시작하시든, 이곳은 이미 여러분의 자리입니다.</p>
      </header>

      <div className="cl-end top"><b>Calling</b><span>나를 위한 하나님의 부르심</span></div>
      <ol className="cl-road">
        {STAGES.map((s, i) => s.gate ? (
          <li key={i} className="cl-gate"><span>{s.gate}</span></li>
        ) : (
          <li key={i} className={`cl-stage s${s.n}`}>
            <div className="cl-num">{s.n}</div>
            <div className="cl-body">
              <div className="cl-title"><b>{s.name}</b><em>{s.who} · {s.en}</em></div>
              <div className="cl-area">{s.area}</div>
              {s.note && <div className="cl-note">{s.note}</div>}
              <dl>{s.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            </div>
          </li>
        ))}
      </ol>
      <div className="cl-end"><b>Mission</b><span>열방을 위한 하나님의 보내심</span></div>

      <section className="cl-cta">
        <h2>퍼듀교회 가족이 되어 주세요</h2>
        <p>등록카드를 보내 주시면 새가족팀이 연락을 드립니다. 웰컴테이블(새가족환영회)을 비롯해 다음 걸음을 하나씩 안내해 드리겠습니다.</p>
        <a href={FORMS.register} target="_blank" rel="noopener" className="cl-btn">등록카드 작성하기</a>
      </section>
    </main>
  );
}
