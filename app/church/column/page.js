import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import { PostCard } from "../../../components/BlogBrowser";
import { churchColumns } from "../../../lib/content";

export const revalidate = 300;
export default async function Column() {
  const all = await churchColumns();
  return (
    <>
      <Header />
      <main className="cx cx-page" data-sec="word">
        <div className="cx-ph"><small>COLUMN</small><h1>칼럼</h1><p>말씀과 삶, 질문과 배움을 나눕니다.</p></div>
        <div className="pgrid">{all.map((x) => <PostCard key={x.id} x={x} href={`/church/column/${x.id}`} />)}</div>
      </main>
      <Footer />
    </>
  );
}
