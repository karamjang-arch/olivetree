import Header from "../../components/Header";
import Footer from "../../components/Footer";
import Calendar from "../../components/Calendar";
import BlogBrowser, { PostCard } from "../../components/BlogBrowser";
import { collapseSeries } from "../../components/PostArt";
import SeriesBoard from "../../components/SeriesBoard";
import { metaOf } from "../../lib/blog";
import { familyTrips } from "../../lib/trip";
import { libAll } from "../../lib/library";
import { blogList, blogEvents, blogLinks, todayKey, cardDecks } from "../../lib/content";

export const revalidate = 86400;
export const metadata = { title: "블로그 · Olive Tree" };

export default async function BlogHome() {
  const [posts, decks, lib] = await Promise.all([blogList(), cardDecks(), libAll()]);
  // 서재 공개 책 → 「도서」 탭 카드(누르면 서재 상세)
  const books = lib.map((b) => ({
    id: b.id, href: `/library/${b.id}`, slug: "book", cat: "도서", title: b.title,
    subtitle: b.original, summary: b.line, author: [b.author, "서재"].filter(Boolean).join(" · "),
    created: b.noted || "", posted: "", cover: b.cover, topics: b.topics, tags: [], types: [], bibles: [],
  }));
  const recent = collapseSeries(posts).slice(0, 3);
  const covers = Object.fromEntries(decks.filter((d) => d.cover).map((d) => [d.id, d.cover]));
  return (
    <>
      <Header />
      <main className="wrap">
        <div className="narrow-top">
          <div className="label">Blog</div>
          <h1 className="serif page-title">블로그</h1>
        </div>

        {recent.length > 0 && (
          <section className="block">
            <div className="label">Latest</div>
            <h2>최근 올린 글</h2>
            <div className="pgrid">{recent.map((it) => it.post ? <PostCard key={it.post.id} x={it.post} /> : <SeriesBoard key={it.series.name} s={it.series} m={metaOf(it.series.slug)} covers={covers} />)}</div>
          </section>
        )}

        <section className="block" id="archive">
          <div className="label">Archive</div>
          <h2>모아 보기</h2>
          <BlogBrowser posts={posts} books={books} decks={decks} trips={familyTrips(posts)} />
        </section>

        <section className="block" id="calendar">
          <div className="label">Calendar</div>
          <h2>블로그 달력</h2>
          <p className="muted">속이 찬 점은 글을 쓴 날, 빈 점은 글이 가리키는 날입니다.</p>
          <Calendar events={blogEvents(posts)} today={todayKey()} mode="blog" links={blogLinks(posts)} />
        </section>
        <Footer />
      </main>
    </>
  );
}
