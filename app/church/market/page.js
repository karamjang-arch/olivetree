import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import { gsMarket } from "../../../lib/gsite";

export const revalidate = 21600;
const Line = ({ t }) => {
  const parts = t.split(/(\[\[[^\]]+\]\])/g);
  return <p>{parts.map((p, i) => { const m = p.match(/^\[\[([^|]+)\|(.*)\]\]$/); return m ? <a key={i} href={m[1].startsWith("http") ? m[1] : `mailto:${m[1].replace(/^mailto:/, "")}`} target="_blank" rel="noopener">{m[2] || m[1]}</a> : p; })}</p>;
};
export default async function Market() {
  const { intro, posts } = await gsMarket();
  return (
    <>
      <Header />
      <main className="cx cx-page" data-sec="life">
        <div className="cx-ph"><small>MARKET</small><h1>사고팔고</h1><p>교우와 한인 커뮤니티의 나눔·판매·렌트 소식입니다.</p></div>
        <section className="gs-mk">
          {posts.length ? posts.map((p, i) => (
            <article key={i}><h3>{p.title}</h3>{p.body.map((l, j) => <Line key={j} t={l} />)}</article>
          )) : <p>지금 올라온 글이 없습니다.</p>}
        </section>
        {intro.length > 0 && <section className="gs-how"><h2>글 올리는 방법</h2>{intro.map((l, i) => <Line key={i} t={l} />)}</section>}
      </main>
      <Footer />
    </>
  );
}
