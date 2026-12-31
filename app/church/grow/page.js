import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import AutoFrame from "../../../components/AutoFrame";

export default function Grow() {
  return (
    <>
      <Header />
      <main className="cx cx-page" data-sec="grow">
        <div className="cx-ph"><small>DISCIPLESHIP · 2027 상반기</small><h1>2027 양육 신청</h1><p>2027년 상반기 양육 과정입니다. 과정을 살펴보시고 과정마다 있는 「신청하기」로 신청해 주세요.</p></div>
        <AutoFrame src="/church/grow.html" title="양육 과정" />
      </main>
      <Footer />
    </>
  );
}
