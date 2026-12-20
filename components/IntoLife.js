import Link from "next/link";
import TextSize from "./TextSize";
import QuestionList from "./QuestionList";
import { fmtDate } from "../lib/content";

// 인투 라이프: 주일설교 노션 페이지(영상·본문·요약·나눔 질문·PDF)를 큰 글씨로
export default function IntoLife({ s, base = "/intolife", past = [], embed = false }) {
  if (!s) return <p className="muted">아직 올라온 나눔이 없습니다.</p>;
  const [y, m, d] = s.date.split("-");
  return (
    <TextSize>
      <header className="il-head">
        <div className="il-kicker">INTO LIFE · 퍼듀교회 이번 주 말씀 나눔</div>
        <h1>{s.title.replace(/\s*\\\|\s*/g, " | ")}</h1>
        <div className="il-meta">{Number(y)}년 {fmtDate(s.date)} · {s.passage}{s.series ? ` · ${s.series}` : ""}</div>
      </header>

      {s.video ? (
        <section className="il-card">
          <h2>주일설교 영상</h2>
          <div className="video"><iframe src={`https://www.youtube.com/embed/${s.video}`} title={s.title} allowFullScreen loading="lazy" /></div>
        </section>
      ) : s.cover && (
        <section className="il-card">
          <h2>주일설교</h2>
          <figure className="sthumb">
            <img src={`/api/cover/${s.id}`} alt={s.title} />
            <figcaption>설교 영상은 예배 후에 올라옵니다</figcaption>
          </figure>
        </section>
      )}

      {s.scripture && (
        <section className="il-card il-bible">
          <h2>본문 <small>{s.scripture.head || s.passage}</small></h2>
          <ol className="il-verses">
            {s.scripture.verses.map((v, i) => v.sub ? <li key={i} className="il-sub">{v.t}</li> : <li key={i}><sup>{v.n}</sup>{v.t}</li>)}
          </ol>
        </section>
      )}

      {s.summary && (
        <section className="il-card il-sum">
          <h2>말씀 요약</h2>
          <p>{s.summary}</p>
        </section>
      )}

      {s.questions?.length > 0 && (
        <section className="il-card il-q">
          <h2>함께 나눌 질문</h2>
          <QuestionList questions={s.questions} />
        </section>
      )}

      {s.pdf && (
        <a className="il-pdf" href={`/api/intolife/pdf/${s.id}`} target="_blank" rel="noopener">소그룹 질문지 PDF 받기 (인쇄용)</a>
      )}

      {past.length > 0 && (
        <section className="il-past">
          <h2>지난 나눔</h2>
          <ul>
            {past.map((p) => (
              <li key={p.id}><Link href={`${base}/${p.id}`}><span>{p.date.slice(5).replace("-", ".")}</span>{p.title.replace(/\s*\\\|\s*/g, " | ")}</Link></li>
            ))}
          </ul>
        </section>
      )}
      {embed && <div className="il-foot">퍼듀한인장로교회 · Into Life</div>}
    </TextSize>
  );
}
