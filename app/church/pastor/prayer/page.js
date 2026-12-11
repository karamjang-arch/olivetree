import Header from "../../../../components/Header";
import Footer from "../../../../components/Footer";
import PrayerForm from "../../../../components/PrayerForm";

export const metadata = { title: "기도제목 나누기 · 퍼듀한인장로교회", robots: { index: false } };
export default function Prayer() {
  return (
    <>
      <Header />
      <main className="cx cx-page cx-narrow" data-sec="care">
        <div className="cx-ph"><small>PRAYER</small><h1>기도제목 나누기</h1><p>무거운 마음도, 감사한 일도 함께 들고 기도하겠습니다.</p></div>
        <section><PrayerForm /></section>
      </main>
      <Footer />
    </>
  );
}
