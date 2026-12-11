import { intoLifeCurrent, sermonFeatured, upcomingPosters, columnPicks, fmtDate } from "../../../lib/content";
import { PAGES } from "../../../lib/church";

export const revalidate = 300;
export const metadata = { title: "이번 주", robots: { index: false, follow: false } };

const clean = (t = "") => t.replace(/\s*\\?\|\s*/g, " | ");

export default async function Home() {
  const [il, { sunday }, posters, cols] = await Promise.all([intoLifeCurrent(), sermonFeatured(), upcomingPosters(), columnPicks()]);
  return (
    <main className="ch-wrap">
      <section className="ch-week">
        <a href={PAGES.intolife} target="_top" className="ch-card il">
          <svg className="il-art" viewBox="0 0 400 220" aria-hidden="true">
            <path d="M0 190 C80 150 150 165 220 150 C290 135 340 150 400 130 L400 220 L0 220Z" fill="#e8d9bd" />
            <path d="M0 205 C100 180 190 196 280 178 C330 168 370 172 400 165 L400 220 L0 220Z" fill="#dcc7a1" />
            <g fill="#a98b5c" opacity=".55">
              <path d="M228 170 l22-20 22 20 v26 h-44z" /><rect x="244" y="180" width="12" height="16" fill="#f3ece0" />
              <circle cx="300" cy="166" r="7" /><rect x="294" y="173" width="12" height="22" rx="4" />
              <circle cx="320" cy="170" r="5.5" /><rect x="315.5" y="176" width="9" height="19" rx="3" />
            </g>
            <g stroke="#a98b5c" strokeWidth="5" strokeLinecap="round" opacity=".6"><path d="M362 196 V96 M344 120 H380" /></g>
            <g stroke="#7f9a6a" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".7"><path d="M206 196 C206 178 206 168 206 160" /><path d="M206 172 C196 168 192 160 194 152 C202 154 206 162 206 172" fill="#9bb586" /><path d="M206 166 C214 160 222 160 226 154 C220 150 210 154 206 166" fill="#9bb586" /></g>
          </svg>
          <small>INTO LIFE · 선포된 말씀, 삶이 되다</small>
          <b className="il-brand">인투 라이프</b>
          <b>{il ? clean(il.title) : "이번 주 말씀 나눔"}</b>
          <em>{il ? `${il.passage} · 나눔 질문 ${il.questions?.length || 0}개` : "소그룹 나눔"}</em>
          <span className="go">이번 주 나눔 열기 →</span>
        </a>
        <a href={PAGES.sermon} target="_top" className="ch-card sm" style={sunday?.video ? { backgroundImage: `linear-gradient(180deg,rgba(15,42,71,.55),rgba(15,42,71,.92)),url(https://i.ytimg.com/vi/${sunday.video}/hqdefault.jpg)` } : undefined}>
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
            {cols.map((x) => (
              <a key={x.label} href={x.lib ? `/library/${x.id}` : `/embed/column/${x.id}`} target="_blank" rel="noopener" className="ch-col">
                <small>{x.label}{x.series ? ` · ${x.series}` : ""}</small>
                <b>{x.title}</b>
                {x.summary && <em>{x.summary}</em>}
              </a>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
