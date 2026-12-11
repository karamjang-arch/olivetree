import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import RegisterForm from "../../../components/RegisterForm";

export const metadata = { title: "등록카드 · 퍼듀한인장로교회", robots: { index: false } };
export default function Register() {
  return (
    <>
      <Header />
      <main className="cx cx-page cx-narrow" data-sec="new">
        <div className="cx-ph"><small>MEMBERSHIP</small><h1>등록카드</h1><p>사랑과 섬김의 퍼듀교회 가족이 되신 것을 환영합니다. 등록카드를 보내 주시면 새가족팀이 연락을 드립니다.</p></div>
        <section><RegisterForm /></section>
      </main>
      <Footer />
    </>
  );
}
