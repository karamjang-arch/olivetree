import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import AutoFrame from "../../../components/AutoFrame";
import { FORMS } from "../../../lib/church";

export default function Grow() {
  return (
    <>
      <Header />
      <main className="cx cx-page" data-sec="grow">
        <div className="cx-ph"><small>DISCIPLESHIP</small><h1>양육 신청</h1><p>어느 자리에 계시든 함께하실 수 있습니다. 과정을 살펴보시고 신청해 주세요.</p>
          <a className="cx-btn" href={FORMS.discipleship} target="_blank" rel="noopener">이번 학기 양육 신청서 열기</a></div>
        <AutoFrame src="/church/grow.html" title="양육 과정" />
      </main>
      <Footer />
    </>
  );
}
