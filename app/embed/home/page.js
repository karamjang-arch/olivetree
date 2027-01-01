import { groupQuestions } from "../../../components/QuestionList";
import { intoLifeCurrent, sermonFeatured, upcomingPosters, columnPicks, fmtDate } from "../../../lib/content";
import { PAGES } from "../../../lib/church";
import { libMonthly, posterOf } from "../../../lib/library";
import { familyToday } from "../../../lib/family";

export const revalidate = 86400;
export const metadata = { title: "이번 주", robots: { index: false, follow: false } };

const clean = (t = "") => t.replace(/\s*\\?\|\s*/g, " | ");

export default async function Home() {
  const [il, { sunday }, posters, cols, { cur: book }] = await Promise.all([intoLifeCurrent(), sermonFeatured(), upcomingPosters(), columnPicks(), libMonthly()]);
  const fam = familyToday();
  const poster = posterOf(book);
  return (
    <div className="ch-wrap">
      <section className={`ch-week${book && fam ? " n5" : book || fam ? " n4" : ""}`}>
        <a href={PAGES.intolife} target="_top" className="ch-card il">
          <span className="il-glow" aria-hidden="true" />
          <svg className="il-ring" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="40" /><circle cx="100" cy="100" r="70" /><circle cx="100" cy="100" r="98" /><circle className="d" cx="100" cy="2" r="2.5" /><circle className="d" cx="30" cy="100" r="2.5" /></svg>
          <svg className="il-wave a" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 C200 20 400 20 600 55 C800 90 1000 90 1200 50 L1200 120 L0 120Z" /></svg>
          <svg className="il-wave b" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70 C250 40 450 95 700 70 C900 50 1050 40 1200 65 L1200 120 L0 120Z" /></svg>
          <small>INTO LIFE · 선포된 말씀, 삶이 되다</small>
          <b className="il-brand">인투 라이프</b>
          <b>{il ? clean(il.title) : "이번 주 말씀 나눔"}</b>
          <em>{il ? `${il.passage} · 나눔 질문 ${groupQuestions(il.questions).length}개` : "소그룹 나눔"}</em>
          <span className="go">이번 주 나눔 열기 →</span>
        </a>
        {fam && (
          <a href={PAGES.family} target="_top" className="ch-card fam">
            <small>올리브 테이블 · 오늘의 가정예배</small>
            <span className="ot" lang="en">Olive Table</span>
            <b>{fam.title.ko}</b>
            <em>{fam.ref.ko} · 나눔 질문 {fam.questions.length}개와 기도</em>
            <span className="go">온 가족이 함께 열기 →</span>
          </a>
        )}
        <a href={PAGES.sermon} target="_top" className="ch-card sm" style={sunday?.video || sunday?.cover ? { backgroundImage: `linear-gradient(180deg,rgba(15,42,71,.55),rgba(15,42,71,.92)),${sunday.video ? `url(https://i.ytimg.com/vi/${sunday.video}/hqdefault.jpg)` : `url(/api/cover/${sunday.id})`}` } : undefined}>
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
        {book && (
          <a href={`/library/${book.id}`} target="_top" className={`ch-card bk${poster ? " pic" : ""}`} style={poster ? { backgroundImage: `linear-gradient(90deg,rgba(13,45,58,.6),rgba(13,45,58,0) 62%),url(${poster.card})` } : undefined}>
            <small>{poster ? "" : "BOOK OF THE MONTH · "}{Number(book.month.slice(5))}월 이달의 책</small>
            <b>{book.title}</b>
            <em>{book.author}</em>
            <span className="go">함께 읽기 →</span>
          </a>
        )}
      </section>

      {posters.length > 0 && (
        <section className="ch-sec">
          <h2>다가오는 행사</h2>
          <div className={`ch-posters n${Math.min(posters.length, 3)}`}>
            {posters.slice(0, 3).map((p) => (
              <a key={p.id} href={`/events/${p.id}`} target="_top" className="ch-poster"><figure>
                {p.wide
                  ? <div className="ch-wide"><img src={`/api/cover/${p.id}`} alt={p.title} loading="lazy" /><div>{p.lead.map((t, i) => <p key={i}>{t}</p>)}</div></div>
                  : <img src={`/api/poster/${p.id}?v=${p.v}`} alt={p.title} loading="lazy" />}
                <figcaption><b>{p.title}</b><span>{p.start.slice(5).replace("-", ".")}{p.end && p.end !== p.start ? ` – ${p.end.slice(5).replace("-", ".")}` : ""} · 자세히 →</span></figcaption>
              </figure></a>
            ))}
          </div>
        </section>
      )}

      {cols.length > 0 && (
        <section className="ch-sec">
          <h2>최근 칼럼 <a href={PAGES.column} target="_top">모두 보기 →</a></h2>
          <div className="ch-cols">
            {cols.map((x) => (
              <a key={x.label} href={x.lib ? `/library/${x.id}` : `/church/column/${x.id}`} target="_top" className="ch-col">
                <small>{x.label}{x.series ? ` · ${x.series}` : ""}</small>
                <b>{x.title}</b>
                {x.summary && <em>{x.summary}</em>}
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
