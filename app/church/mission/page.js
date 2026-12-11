import Header from "../../../components/Header";
import Footer from "../../../components/Footer";

export default function Mission() {
  return (
    <>
      <Header />
      <main className="cx cx-page cx-narrow">
        <div className="cx-ph"><small>MISSION FUND</small><h1>작은 후원, 큰 기적</h1><p>“하나의 도시락이 오천 명을 먹였습니다.” 오병이어의 기적처럼, 작은 헌신도 하나님 손에 들려지면 다음 세대를 세우는 큰 열매를 맺습니다.</p></div>
        <div className="cx-mfbtn">
          <a href="https://go.missionfund.org/purduechurchmonthly" target="_blank" rel="noopener"><img src="/church/mf-monthly.jpg" alt="정기후원" /><b>정기후원 하기</b></a>
          <a href="https://go.missionfund.org/purduechurch2025" target="_blank" rel="noopener"><img src="/church/mf-once.jpg" alt="특별후원" /><b>특별후원 하기</b></a>
        </div>
        <img className="cx-full" src="/church/mf-1.jpg" alt="미션펀드 안내" />
        <img className="cx-full" src="/church/mf-2.jpg" alt="미션펀드 정기후원" />
        <img className="cx-full" src="/church/mf-3.jpg" alt="미션펀드 안내" />
      </main>
      <Footer />
    </>
  );
}
