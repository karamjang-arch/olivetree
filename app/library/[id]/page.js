import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import Blocks from "../../../components/Blocks";
import BookCover from "../../../components/BookCover";
import Comments from "../../../components/Comments";
import { BookCard } from "../../../components/LibraryBrowser";
import { PostCard } from "../../../components/BlogBrowser";
import BookToc from "../../../components/BookToc";
import { libGet, libEvery, libPair } from "../../../lib/library";
import { blogList } from "../../../lib/content";

export const revalidate = 86400;
// 미리 만들지 않고, 처음 열릴 때 한 번 만들어 보관한다(빈 목록 = 요청 때마다 다시 그리지 않음)
export async function generateStaticParams() { return []; }

export async function generateMetadata({ params }) {
  const { id } = await params;
  const b = await libGet(id);
  return b ? { title: b.lang === "en" ? `${b.title.replace(/\s*\(English\)$/, "")} · Library` : `${b.title} · 서재`, description: b.line } : { title: "서재" };
}

// 영어판 화면에서는 난이도·대상도 영어로
const EN = { 입문: "Beginner", 중급: "Intermediate", 심화: "Advanced", 새신자: "New believers", 청년: "Young adults", 부부: "Couples", 부모: "Parents", 리더: "Leaders", 누구나: "Everyone" };
const headOf = (blocks) => blocks.filter((x) => x.type === "heading_2" || x.type === "heading_1").map((x) => (x[x.type].rich_text || []).map((t) => t.plain_text).join(""));

export default async function Book({ params }) {
  const { id } = await params;
  const [b, every, posts] = await Promise.all([libGet(id), libEvery(), blogList()]);
  if (!b) notFound();
  const en = b.lang === "en";
  const other = libPair(every, b);
  const all = every.filter((x) => x.lang !== "en");
  const title = en ? b.title.replace(/\s*\(English\)$/, "") : b.title;
  const toc = headOf(b.blocks);
  const withBooks = all.filter((x) => x.id !== b.id && b.withBooks.includes(x.id));
  const related = posts.filter((p) => b.posts.includes(p.id) || p.books?.includes(b.id));
  const facts = [
    [en ? "Author" : "저자", b.author], [en ? "Translator" : "옮긴이", b.translator], [en ? "Publisher" : "출판사", b.publisher], [en ? "Published" : "출간", b.year],
    [en ? "Pages" : "쪽수", b.pages ? (en ? `${b.pages} pp.` : `${b.pages}쪽`) : ""], [en ? "Notes written" : "정리한 날", b.noted ? b.noted.replaceAll("-", ". ") : ""],
  ].filter(([, v]) => v);
  return (
    <>
      <Header />
      <main className="wrap bookpage" lang={en ? "en" : undefined}>
        <div className="bk-topline">
          <Link href="/library" className="back">{en ? "← Library" : "← 서재"}</Link>
          {other && (
            <div className="langsw" role="group" aria-label="언어 Language">
              <Link href={`/library/${en ? other.id : b.id}`} className={en ? "" : "on"} aria-current={en ? undefined : "true"}>우리말</Link>
              <Link href={`/library/${en ? b.id : other.id}`} className={en ? "on" : ""} aria-current={en ? "true" : undefined} lang="en">English</Link>
            </div>
          )}
        </div>
        <section className="bookhero">
          <BookCover b={b} size="xl" />
          <div className="bh-info">
            <div className="label">{b.month ? `${Number(b.month.slice(5))}월 이달의 책 · ` : ""}{en ? "Book notes" : b.kind}{b.status === "출간 예정" ? " · 출간 예정" : ""}</div>
            <h1 className="serif post-title">{title}</h1>
            {b.original && <div className="bk-orig">{b.original}</div>}
            <dl className="facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            <div className="bk-chips">{[b.level, ...b.who].filter(Boolean).map((t) => <span key={t}>{en ? EN[t] || t : t}</span>)}</div>
            {b.buy && <a className="btn primary" href={b.buy} target="_blank" rel="noreferrer">{en ? "Get the book" : "책 구하기"}</a>}
          </div>
        </section>

        {b.line && (
          <blockquote className="bigline">
            <p>{b.line}</p>
            {b.lineSrc && <cite>{b.lineSrc}</cite>}
          </blockquote>
        )}

        <div className={`bookbody${toc.length > 2 ? " withtoc" : ""}`}>
          {toc.length > 2 && <BookToc toc={toc} en={en} />}
          <article className="post article-body" style={{ "--hue": "#2c4f7a", "--tint": "#e5edf6" }}>
            <Blocks blocks={b.blocks} anchors open />
          </article>
        </div>

        {related.length > 0 && (
          <section className="block">
            <div className="label">Blog</div>
            <h2>{en ? "Posts on this book" : "이 책에 관한 글"}</h2>
            <div className="pgrid">{related.map((x) => <PostCard key={x.id} x={x} />)}</div>
          </section>
        )}
        {withBooks.length > 0 && (
          <section className="block">
            <div className="label">Shelf</div>
            <h2>{en ? "Read alongside" : "함께 읽을 책"}</h2>
            <div className="shelf">{withBooks.map((x) => <BookCard key={x.id} b={x} />)}</div>
          </section>
        )}
        <div className="panel t-comment">
          <h3>{en ? "Comments" : "댓글"}</h3>
          <Comments target={`book:${b.id}`} label={title} />
        </div>
        <Footer />
      </main>
    </>
  );
}
