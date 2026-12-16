import Link from "next/link";
import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import { d6List } from "../../../lib/content";
import D6Filter from "../../../components/D6Filter";

export const revalidate = 86400;
export const metadata = { title: "암송 · Olive Tree" };

export default async function Recitation() {
  const cards = await d6List();
  return (
    <>
      <Header />
      <main className="wrap sv" data-sec="grow">
        <div className="narrow-top sv-ph">
          <small className="church-only">MEMORY</small>
          <div className="label blog-only">Blog · Memory</div>
          <h1 className="serif page-title">암송</h1>
        </div>
        <div className="sv-body">
        <Link href="/blog" className="back blog-only">← 블로그로</Link>

        <a className="ow-banner" href="https://claude.ai/artifact/TUXno3QCTG2SbM2GD7HgxG" target="_blank" rel="noopener">
          <small>OLIVE WORDS</small><b>매일 말씀 암송</b><span>오늘의 구절을 외우고 기록해요. 휴대폰 홈 화면에 추가해 두면 편합니다 →</span>
        </a>

        <section className="block">
          <div className="label">새김 D6</div>
          <h2>말씀 카드</h2>
          <D6Filter cards={cards} />
        </section>

        <section className="block">
          <div className="label">Card News</div>
          <h2>카드뉴스</h2>
          <div className="panel t-text"><h3>준비 중</h3><p className="muted">카드뉴스가 올라오면 이곳에 함께 모입니다.</p></div>
        </section>
        </div>
        <Footer />
      </main>
    </>
  );
}
