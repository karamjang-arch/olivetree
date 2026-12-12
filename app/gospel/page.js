import Link from "next/link";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import GospelTabs from "../../components/GospelTabs";
import { allBooks } from "../../lib/books";
import { FORMS } from "../../lib/church";

export const metadata = { title: "가스펠 스토리 · Olive Tree" };

export default function GospelStory() {
  const books = allBooks().filter((b) => b.series === "story");
  return (
    <>
      <Header />
      <main className="wrap sv" data-sec="grow">
        <div className="narrow-top sv-ph">
          <small className="church-only">GOSPEL</small>
          <div className="label blog-only">Gospel</div>
          <h1 className="serif page-title">가스펠</h1>
          <GospelTabs active="story" />
        </div>
        <div className="sv-body">
        <div className="cards list">
          {books.map((b) => (
            <div key={b.slug} className={`card book ${b.kind === "교재" ? "t-text" : "t-audio"}`}>
              <h3 className="bandh">{b.kind === "교재" ? "가스펠 교재" : "가스펠 스토리 · 책"}</h3>
              <div className="body">
                <div className="ctitle">{b.ko.title}</div>
                {b.en && <div className="cmeta">{b.en.title}</div>}
                <p className="excerpt">{b.blurb}</p>
                <div className="btns">
                  <Link className="btn primary" href={`/gospel/read/${b.slug}?lang=ko`}>한국어로 읽기</Link>
                  {b.en && <Link className="btn" href={`/gospel/read/${b.slug}?lang=en`}>Read in English</Link>}
                </div>
              </div>
            </div>
          ))}
        </div>
        <a className="church-only cx-apply" href={FORMS.discipleship} target="_blank" rel="noopener">
          <small>가스펠 스토리 · 일대일 양육</small><b>함께 읽어 갈 길잡이와 연결해 드립니다</b><span>신청하기 →</span>
        </a>
        </div>
        <Footer />
      </main>
    </>
  );
}
