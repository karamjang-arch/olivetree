import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import BlogBrowser from "../../../components/BlogBrowser";
import { churchColumns, cardDecks } from "../../../lib/content";

export const revalidate = 86400;
export default async function Column() {
  const [all, decks] = await Promise.all([churchColumns(), cardDecks()]);
  const ids = new Set(all.map((x) => x.id));
  return (
    <>
      <Header />
      <main className="cx cx-page" data-sec="word">
        <div className="cx-ph"><small>COLUMN</small><h1>칼럼</h1><p>말씀과 삶, 질문과 배움을 나눕니다. 주제·성경·연재로 찾아보거나, 카드뉴스로 넘겨 보세요.</p></div>
        <section id="archive"><BlogBrowser posts={all} decks={decks.filter((d) => ids.has(d.id))} base="/church/column" church /></section>
      </main>
      <Footer />
    </>
  );
}
