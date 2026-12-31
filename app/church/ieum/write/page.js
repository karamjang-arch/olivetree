import Link from "next/link";
import Header from "../../../../components/Header";
import Footer from "../../../../components/Footer";
import IeumForm from "../../../../components/IeumForm";

// 알럼나이께 드리는 입력 전용 주소: 가족 소개 없이 폼만 보인다
export const metadata = { title: "이음 소식 전하기 · 퍼듀한인장로교회", description: "퍼듀교회를 거쳐 가신 가족들의 소식을 기다립니다. 근황과 사진, 기도 제목, 이야기를 들려주세요." };

export default function IeumWrite() {
  return (
    <>
      <Header />
      <main className="cx cx-page cx-narrow" data-sec="life">
        <div className="cx-ph"><small>IEUM · ALUMNI</small><h1>소식 전하기</h1><p>퍼듀교회를 거쳐 가신 모든 분은 지금도 퍼듀의 가족입니다. 어디에 계시든 소식을 들려주세요. 함께 기뻐하고 함께 기도하겠습니다.</p></div>
        <section>
          <IeumForm />
        </section>
        <p className="ie-back"><Link href="/church/ieum">퍼듀 가족 이야기 보러 가기 →</Link></p>
      </main>
      <Footer />
    </>
  );
}
