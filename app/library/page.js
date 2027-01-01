import Link from "next/link";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import BookCover from "../../components/BookCover";
import LibraryBrowser from "../../components/LibraryBrowser";
import { libEvery, libPair, posterOf, thisMonth } from "../../lib/library";

export const revalidate = 86400;
export const metadata = { title: "서재", description: "이달의 책과 함께 읽고 싶은 책" };

export default async function Library() {
  const every = await libEvery();
  const all = every.filter((b) => b.lang !== "en");
  const monthly = all.filter((b) => b.month).sort((a, b) => a.month.localeCompare(b.month));
  const ours = all.filter((b) => b.kind === "우리가 쓴 책" && !b.month);
  const books = all.filter((b) => b.kind !== "우리가 쓴 책" && !b.month);
  const now = thisMonth();
  // 이번 달 책이 없으면 다가오는 첫 책을 앞세운다
  const cur = (monthly.find((b) => b.month === now) || monthly.find((b) => b.month > now) || monthly[monthly.length - 1])?.id;
  const curBook = monthly.find((b) => b.id === cur);
  const poster = posterOf(curBook);
  const years = [...new Set(monthly.map((b) => b.month.slice(0, 4)))];
  return (
    <>
      <Header />
      <main className="wrap sv" data-sec="grow">
        <div className="narrow-top sv-ph">
          <small className="church-only">LIBRARY</small>
          <div className="label blog-only">Library</div>
          <h1 className="serif page-title">서재</h1>
          <p className="muted">한 권을 오래 곁에 두고 읽을 수 있도록, 책마다 읽는 길을 정리해 둡니다.</p>
        </div>
        <div className="sv-body">

        {monthly.length > 0 && (
          <section className="block" id="monthly">
            <div className="label">Book of the Month</div>
            <h2>{years.length === 1 ? `${years[0]} ` : ""}이달의 책</h2>
            <p className="muted mb-lede">한 달에 한 권, 온 교회가 같은 책을 읽습니다.</p>
            {poster && (
              <Link href={`/library/${cur}`} className="mb-poster">
                <img src={poster.wide} width="1600" height="900" alt={`${Number(curBook.month.slice(5))}월 이달의 책 「${curBook.title}」 포스터`} />
              </Link>
            )}
            <div className="mshelf">
              {monthly.map((b) => {
                const en = libPair(every, b);
                return (
                  <article key={b.id} className={`mbook${b.id === cur ? " cur" : ""}`}>
                    <Link href={`/library/${b.id}`} className="mb-cover" aria-label={b.title}><BookCover b={b} size="lg" /></Link>
                    <div className="mb-info">
                      <div className="mb-month"><b>{Number(b.month.slice(5))}월</b>{b.id === cur && <span>{b.month === now ? "이번 달" : "첫 책"}</span>}</div>
                      <Link href={`/library/${b.id}`} className="bk-title big">{b.title}</Link>
                      {b.original && <div className="bk-orig">{b.original}</div>}
                      <div className="bk-author">{b.author}</div>
                      {b.line && <p className="bk-line">{b.line}</p>}
                      <div className="mb-go">
                        <Link className="btn primary" href={`/library/${b.id}`}>{en ? "우리말로 읽기" : "읽기"}</Link>
                        {en && <Link className="btn" href={`/library/${en.id}`} lang="en">Read in English</Link>}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {ours.length > 0 && (
          <section className="block" id="ours">
            <div className="label">Our Books</div>
            <h2><span className="blog-only">우리가 쓴 책</span><span className="church-only">담임목사 신간</span></h2>
            <div className="ourshelf">
              {ours.map((b) => (
                <Link key={b.id} href={`/library/${b.id}`} className="ourbook">
                  <BookCover b={b} size="lg" />
                  <div>
                    <div className="bk-title big">{b.title}</div>
                    {b.original && <div className="bk-orig">{b.original}</div>}
                    <div className="bk-author">{b.author}</div>
                    {b.line && <p className="bk-line">{b.line}</p>}
                    <span className="more">자세히 →</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {(books.length > 0 || monthly.length === 0) && (
          <section className="block">
            <div className="label">Shelf</div>
            <h2>함께 읽고 싶은 책</h2>
            {books.length === 0
              ? <div className="panel t-text"><h3>준비 중</h3><p className="muted">한 권씩 정리해 올립니다.</p></div>
              : <LibraryBrowser books={books} />}
          </section>
        )}
        </div>
        <Footer />
      </main>
    </>
  );
}
