import Link from "next/link";
import { isMain, partName } from "../../../../lib/part";
import { notFound } from "next/navigation";
import Header from "../../../../components/Header";
import Comments from "../../../../components/Comments";
import Footer from "../../../../components/Footer";
import { getBlogPost, blogList } from "../../../../lib/content";
import { COLUMN_HIDE_SERIES } from "../../../../lib/church";
import { metaOf } from "../../../../lib/blog";
import Blocks from "../../../../components/Blocks";
import { PostCard } from "../../../../components/BlogBrowser";
import { BookCard } from "../../../../components/LibraryBrowser";
import { libAll } from "../../../../lib/library";
import { cardsFromBlocks } from "../../../../lib/cards";

export const revalidate = 86400;
// 미리 만들지 않고, 처음 열릴 때 한 번 만들어 보관한다(빈 목록 = 요청 때마다 다시 그리지 않음)
export async function generateStaticParams() { return []; }

export async function generateMetadata({ params }) {
  const { id } = await params;
  const p = await getBlogPost(id);
  if (!p) return { title: "블로그 · Olive Tree" };
  const t = p.series ? `${p.series} ${partName(p) ? `${partName(p)} ` : ""}· ${p.title}` : p.title;
  const og = cardsFromBlocks(p.blocks).length ? [{ url: `/api/card/${p.id}/1`, width: 1080, height: 1350 }] : undefined;
  return { title: `${t} · Olive Tree`, description: p.subtitle || p.summary, openGraph: { title: t, description: p.subtitle || p.summary, ...(og && { images: og }) } };
}

const NUM = ["", "①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩"];

export default async function PostPage({ params, church = false }) {
  const { id } = await params;
  // 교회 웹(칼럼)에서는 모든 연결을 칼럼 쪽으로
  const u = (h) => !church ? h : h.replace(/^\/blog\/p\//, "/church/column/").replace(/^\/blog\/s\/(.*)$/, (_, s) => `/church/column?series=${s}`).replace(/^\/blog(\?|$)/, "/church/column$1");
  const [p, all, lib] = await Promise.all([getBlogPost(id), blogList(), libAll()]);
  if (!p) notFound();
  const m = metaOf(p.slug);
  const books = lib.filter((b) => p.books?.includes(b.id) || b.posts.includes(p.id));
  const series = p.series ? all.filter((x) => x.series === p.series).sort((a, b) => (a.part ?? 99) - (b.part ?? 99)) : [];
  const idx = series.findIndex((x) => x.id === p.id);
  const prev = idx > 0 ? series[idx - 1] : null;
  const next = idx >= 0 && idx < series.length - 1 ? series[idx + 1] : null;
  const cards = cardsFromBlocks(p.blocks);
  const keys = new Set([...(p.topics || []), ...(p.tags || [])]);
  const related = all
    .filter((x) => !church || (x.church && x.slug !== "family" && !COLUMN_HIDE_SERIES.includes(x.series)))
    .filter((x) => x.id !== p.id && (!p.series || x.series !== p.series))
    .map((x) => ({ x, s: [...(x.topics || []), ...(x.tags || [])].filter((k) => keys.has(k)).length }))
    .filter((r) => r.s > 0).sort((a, b) => b.s - a.s).slice(0, 3).map((r) => r.x);
  const relatedShown = related;

  return (
    <>
      <Header />
      <main className="wrap narrow article" style={{ "--hue": m.hue, "--tint": m.tint }}>
        <Link href={u("/blog")} className="back">← {church ? "칼럼" : "블로그"}</Link>
        <div className="eyebrow">
          <Link href={u(`/blog?cat=${p.slug}`)}>{m.name}</Link>
          {p.series && <><span className="sep">/</span><Link href={u(`/blog/s/${encodeURIComponent(p.series)}`)}>{p.series}</Link>{p.partLabel ? <span className="partno">{p.partLabel}</span> : p.part ? <span className="partno">{p.part} / {series.filter(isMain).length}</span> : p.part === 0 ? <span className="partno">대문</span> : null}</>}
        </div>
        <h1 className="serif post-title">{p.title}</h1>
        {p.subtitle && <p className="post-sub">{p.subtitle}</p>}
        <div className="post-meta">
          <span>{p.created.replaceAll("-", ". ")}</span>
          {p.author && <span>{p.author}</span>}
        </div>
        {p.topics?.length > 0 && (
          <div className="topicrow">{p.topics.map((t) => <Link key={t} href={u(`/blog?topic=${encodeURIComponent(t)}`)}>{t}</Link>)}</div>
        )}

        {p.cover && <img className="post-cover" src={`/api/cover/${p.id}`} alt="" />}
        {p.video && <div className="vwrap"><iframe src={`https://www.youtube.com/embed/${p.video}`} allowFullScreen title="영상" /></div>}
        <article className="post">
          <Blocks blocks={p.blocks} />
        </article>


        {(p.tags.length > 0 || p.types.length > 0 || p.bibles?.length > 0) && (
          <div className="post-foot">
            {[...p.types, ...p.tags].length > 0 && (
              <div className="tagrow">{[...p.types, ...p.tags].map((t) => <Link key={t} href={u(`/blog?tag=${encodeURIComponent(t)}`)}>#{t}</Link>)}</div>
            )}
            {p.bibles?.length > 0 && (
              <div className="biblerow"><b>이 글의 성경</b>{p.bibles.map((t) => <Link key={t} href={u(`/blog?bible=${encodeURIComponent(t)}`)}>{t}</Link>)}</div>
            )}
          </div>
        )}

        {books.length > 0 && (
          <section className="postbooks">
            <div className="label">Book</div>
            <h3>이 글의 책</h3>
            <div className="shelf">{books.map((b) => <BookCard key={b.id} b={b} />)}</div>
          </section>
        )}

        {p.series && (
          <section className="seriesbox">
            <div className="label">Series</div>
            <h3><Link href={u(`/blog/s/${encodeURIComponent(p.series)}`)}>{p.series}</Link></h3>
            {series.some((x) => x.lat != null) && <Link className="seriesmap" href={u(`/blog/s/${encodeURIComponent(p.series)}`)}>여정 지도로 보기 →</Link>}
            <ol>
              {series.map((x) => (
                <li key={x.id} className={x.id === p.id ? "on" : ""}>
                  <span className="n">{x.part === 0 ? "◦" : x.partLabel ? "·" : NUM[x.part] || x.part || "·"}</span>
                  {x.id === p.id ? <span>{x.title}</span> : <Link href={u(`/blog/p/${x.id}`)}>{x.title}</Link>}
                </li>
              ))}
              {!next && !series.at(-1)?.partLabel && <li className="soon"><span className="n">{NUM[(p.part || series.length) + 1] || "·"}</span><span>다음 편을 준비하고 있습니다</span></li>}
            </ol>
            {(prev || next) && (
              <div className="pn">
                {prev ? <Link href={u(`/blog/p/${prev.id}`)}>← 이전 편</Link> : <span />}
                {next ? <Link href={u(`/blog/p/${next.id}`)}>다음 편 →</Link> : <span />}
              </div>
            )}
          </section>
        )}

        {cards.length > 0 && (
          <details className="cardnews">
            <summary>
              <span className="cn-sum"><b>카드뉴스로 보기</b><i>{cards.length}장 · 인스타그램·카톡에 바로 나눌 수 있습니다</i></span>
              <span className="cn-open">펼치기</span>
            </summary>
            <div className="cn-track">
              {cards.map((c) => (
                <figure key={c.n} className="cn-card">
                  <img src={`/api/card/${p.id}/${c.n}`} alt={`${c.n} / ${cards.length} ${c.head || c.title || c.quote || ""}`} loading="lazy" width={1080} height={1350} />
                  <figcaption><span>{c.n} / {cards.length}</span><a href={`/api/card/${p.id}/${c.n}?dl=1`}>이 장 저장</a></figcaption>
                </figure>
              ))}
            </div>
            <a className="cn-zip" href={`/api/card/${p.id}/zip`}>전체 내려받기 (ZIP)</a>
          </details>
        )}

        <div className="panel t-comment">
          <h3>댓글</h3>
          <Comments target={`blog:${p.id}`} label={p.title} />
        </div>

        {relatedShown.length > 0 && (
          <section className="block">
            <div className="label">More</div>
            <h2>함께 읽으면 좋은 글</h2>
            <div className="pgrid">{relatedShown.map((x) => <PostCard key={x.id} x={x} base={church ? "/church/column" : "/blog/p"} />)}</div>
          </section>
        )}
        <Footer />
      </main>
    </>
  );
}
