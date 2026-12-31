import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import AutoFrame from "../../../components/AutoFrame";

export default function Grow() {
  return (
    <>
      <Header />
      <main className="cx cx-page" data-sec="grow">
        <div className="cx-ph"><small>DISCIPLESHIP</small><h1>양육 신청</h1><p>어느 자리에 계시든 함께하실 수 있습니다. 과정을 살펴보시고 과정마다 있는 「신청하기」로 신청해 주세요.</p></div>
        <AutoFrame src="/church/grow.html" title="양육 과정" />
      </main>
      <Footer />
    </>
  );
}
