import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import Link from "next/link";

export const metadata = { title: "아이들 · Grammar in Use" };

export default function GrammarKidsPage() {
  return (
    <>
      <Header />
      <main className="wrap narrow sv" data-sec="grow">
        <div className="sv-ph">
          <div className="label">Grammar in Use · Kids</div>
          <h1 className="serif page-title">아이들 연습실</h1>
        </div>
        <div className="sv-body">
          <div className="pn" style={{ marginBottom: 24 }}><Link href="/grammar">← 홈</Link></div>
          <div className="panel" style={{ textAlign: "center", padding: "40px 24px" }}>
            <h3>준비 중</h3>
            <p style={{ lineHeight: 1.75, color: "var(--muted)" }}>아이들 화면은 곧 열립니다.</p>
          </div>
        </div>
        <Footer />
      </main>
    </>
  );
}
