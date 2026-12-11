import Link from "next/link";
import { intoLifeCurrent, sermonFeatured, upcomingPosters, churchColumns, fmtDate } from "../../../lib/content";
import { PAGES } from "../../../lib/church";

export const revalidate = 300;
export const metadata = { title: "이번 주", robots: { index: false, follow: false } };

const clean = (t = "") => t.replace(/\s*\\?\|\s*/g, " | ");

export default async function Home() {
  const [il, { sunday }, posters, cols] = await Promise.all([intoLifeCurrent(), sermonFeatured(), upcomingPosters(), churchColumns()]);
  return (
    <main className="ch-wrap">
      <section className="ch-week">
        <a href={PAGES.intolife} target="_top" className="ch-card il">
          <small>INTO LIFE · 이번 주 나눔</small>
          <b>{il ? clean(il.title) : "인투 라이프"}</b>
          <em>{il ? `${il.passage} · 질문 ${il.questions?.length || 0}개` : "소그룹 나눔"}</em>
          <span className="go">나눔 열기 →</span>
        </a>
        <a href={PAGES.sermon} target="_top" className="ch-card sm" style={sunday?.video ? { backgroundImage: `linear-gradient(180deg,rgba(15,42,71,.15),rgba(15,42,71,.85)),url(https://i.ytimg.com/vi/${sunday.video}/hqdefault.jpg)` } : undefined}>
          <small>SUNDAY · 주일설교</small>
          <b>{sunday ? clean(sunday.title) : "설교"}</b>
          <em>{sunday ? `${fmtDate(sunday.date)} · ${sunday.passage}` : ""}</em>
          <span className="go">설교 보기 →</span>
        </a>
        <a href={PAGES.bulletin} target="_top" className="ch-card bu">
          <small>BULLETIN · 주보</small>
          <b>이번 주 주보</b>
          <em>예배 순서와 교회 소식</em>
          <span className="go">주보 보기 →</span>
        </a>
      </section>

      {posters.length > 0 && (
        <section className="ch-sec">
          <h2>다가오는 행사</h2>
          <div className={`ch-posters n${Math.min(posters.length, 3)}`}>
            {posters.slice(0, 3).map((p) => (
              <figure key={p.id}>
                <img src={`/api/poster/${p.id}`} alt={p.title} loading="lazy" />
                <figcaption><b>{p.title}</b><span>{p.start.slice(5).replace("-", ".")}{p.end && p.end !== p.start ? ` – ${p.end.slice(5).replace("-", ".")}` : ""}</span></figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {cols.length > 0 && (
        <section className="ch-sec">
          <h2>최근 칼럼 <a href={PAGES.column} target="_top">모두 보기 →</a></h2>
          <div className="ch-cols">
            {cols.slice(0, 3).map((x) => (
              <Link key={x.id} href={`/embed/column/${x.id}`} className="ch-col">
                <small>{x.series || ({ lecture: "강의", notes: "배움", journal: "저널", book: "도서", recitation: "암송" }[x.slug] || "칼럼")}</small>
                <b>{x.title}</b>
                {x.summary && <em>{x.summary}</em>}
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
