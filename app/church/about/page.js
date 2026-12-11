import Header from "../../../components/Header";
import Footer from "../../../components/Footer";

const HIST = [["1984.1", "University Church 건물에서 30명의 한인들이 백서영 목사님을 모시고 창립예배"], ["1986.8", "조흥삼 목사 부임"], ["1989.2", "박창환 목사 부임"], ["1989.7", "University Church 건물 이층으로 이전"], ["1990.1", "미국장로교회 교단(PCUSA) 가입"], ["1991.1", "장로 장립식 (신춘호, 이효옥, 주종남)"], ["1992.9", "김은철 목사 부임"], ["1993.9", "여전도회 첫 바자회"], ["1993.11", "장로 장립식 (이정휘, 김호정, 이상태)"], ["1994.4", "장로 장립식 (차종환)"], ["1995.9", "김택룡 목사 부임"], ["1996.3", "장로 장립식 (김진팔)"], ["1997.1", "영어예배 시작"], ["2004.8", "새 교회(현 위치) 땅과 건물 구입"], ["2007.3", "새 교회로 이사"], ["2007.4", "입당예배"], ["2014.11", "장로 장립식 (오윤택)"], ["2022.5", "김택룡 목사 은퇴"], ["2022.6", "박요셉 목사 부임"], ["2023.12", "이만석 임시목사 부임"], ["2024.4", "장가람 목사 부임"], ["2024.11", "40주년 기념 감사예배"], ["2026.9", "장로 장립식 (박문규, 이석천, 전병국)"]];
const W = [
  ["정기예배", [["주일 1부", "주일 오전 9:30 · 본당"], ["주일 2부", "주일 오전 11:00 · 본당"], ["영어예배", "주일 오후 1:15 · 본당 (학기 중)"], ["새벽기도", "화–금 오전 6시, 토 오전 7시 · 본당"]]],
  ["캠퍼스", [["대학부 작은불꽃", "금요일 오후 7:30 · 본당 (여름 방학 중 쉼)"], ["대학원부 실로암", "격주 금요일 오후 7:30 · Cornerstone 예배실 (여름 방학 중 쉼)"]]],
  ["주일학교", [["유아부 (18–36개월)", "주일 오전 11시 · 유아부실"], ["유치부 (만 3세–K)", "주일 오전 11시 · 유치부실"], ["유초등부 (1–5학년)", "주일 오전 11시 · 유초등부실"], ["중고등부 (6–12학년)", "주일 오전 11시 · Cornerstone 예배실"]]],
];

export default function About() {
  return (
    <>
      <Header />
      <main className="cx cx-page" data-sec="about">
        <div className="cx-ph"><small>ABOUT</small><h1>교회소개</h1></div>
        <img className="cx-group" src="/church/group.jpg" alt="퍼듀교회 가족" />

        <section id="greeting" className="cx-two">
          <div>
            <h2>인사말</h2>
            <p>완전하신 하나님께서 사랑을 가득 담아 그분의 형상을 따라 인격적으로 창조하셨으니 우리는 부족함 없는 존재였습니다. 하지만 사랑과 생명의 주이신 선하신 그분을 떠나서도 행복할 수 있다는 왜곡된 ‘자기 사랑’의 선택 이후 모든 사람은 미움과 죽음과 악에서 헤어 나올 수 없는 고통을 겪게 되었습니다. 그 무엇보다 지존자 안에서 누렸던 ‘충만함’을 더 이상 누릴 수 없게 되니 우리는 모든 상황 가운데 항상 갈급할 수밖에 없게 되었습니다.</p>
            <p>이 갈증을 어떻게 해결할 수 있나요? 다시 하나님의 충만하심 가운데 나아갈 수 있는 유일한 길, 우리의 죄를 대속하신 예수님, 그분을 믿음으로 우리는 영광스러운 하나님의 ‘임재’를 다시 경험하게 되었습니다.</p>
            <p>‘퍼듀교회’는 하나님의 영광의 ‘임재’를 사모하는 예배 공동체입니다. 말씀 가운데 역사하시는 하나님과 동행하며 세상이 말하는 ‘필요’를 따르는 삶을 뛰어넘어 하나님의 음성에 귀 기울이며 이 땅 가운데 ‘하나님의 큰일’을 ‘믿음’ ‘소망’ ‘사랑’으로 펼치는 ‘퍼듀 공동체’에 오신 여러분을 환영합니다.</p>
            <p className="cx-sign">담임목사 장가람</p>
          </div>
          <aside>
            <h3>학력</h3>
            <ul><li>건국대학교 히브리학과 B.A.</li><li>총신대학교 신학대학원 M.Div.</li><li>Hebrew University of Jerusalem, Visiting Graduate (고대 근동과 구약학)</li><li>Gordon-Conwell Theological Seminary Th.M. (성경신학)</li></ul>
            <h3>경력</h3>
            <ul><li>신일교회 전도사 (2004.9–2006.8)</li><li>왕십리교회 전도사 (2006.9–2009.7)</li><li>주평강교회 부목사 (2011.10–2024.2)</li><li>주빌리학교장 (2015.1–2024.2)</li><li>퍼듀한인장로교회 담임목사 (2024.4–현재)</li></ul>
          </aside>
        </section>

        <section id="mission" className="cx-mission">
          <h2>사명선언문</h2>
          <div>
            <article><b>예배</b><p>영화로우신 하나님을 섬기는 예배 공동체</p><em>A Church Worshiping the Glorious God</em></article>
            <article><b>양육</b><p>말씀으로 평신도 리더를 세우고, 다음 세대와 열방을 그리스도의 제자로 삼는 양육 공동체</p><em>A Church Making Disciples of Jesus</em></article>
            <article><b>선교</b><p>성령의 능력으로 캠퍼스 선교 및 지역 복음화를 이루어가는 선교 공동체</p><em>A Church Spreading the Gospel, Empowered by the Holy Spirit</em></article>
          </div>
        </section>

        <section id="worship">
          <h2>예배 안내</h2>
          <div className="cx-wgrid">
            {W.map(([g, rows]) => (
              <div key={g} className="cx-wcard"><h3>{g}</h3><dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>
            ))}
          </div>
          <p className="cx-note">운영위원회(당회 기능 및 행정 총괄): 오윤택 장로, 박문규 장로, 이석천 장로, 전병국 장로, 황성환 안수집사, 진규형 안수집사, 황수화 안수집사</p>
        </section>

        <section id="history">
          <h2>연혁</h2>
          <ol className="cx-hist">{HIST.map(([d, t]) => <li key={d + t}><b>{d}</b><span>{t}</span></li>)}</ol>
        </section>

        <section id="map">
          <h2>오시는 길</h2>
          <p>4505 State Road 26 W, West Lafayette, IN 47906 · 765-532-1512</p>
          <div className="cx-map"><iframe src="https://www.google.com/maps?q=4505+State+Road+26+W,+West+Lafayette,+IN+47906&output=embed" loading="lazy" title="지도" /></div>
        </section>
      </main>
      <Footer />
    </>
  );
}
