import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "../../../components/Header";
import Comments from "../../../components/Comments";
import Footer from "../../../components/Footer";
import { getSermon, sermonWorship, sermonD6Cards, fmtDate } from "../../../lib/content";
import QuestionList from "../../../components/QuestionList";
import MemoryCards from "../../../components/MemoryCards";

export const revalidate = 86400;
// 미리 만들지 않고, 처음 열릴 때 한 번 만들어 보관한다(빈 목록 = 요청 때마다 다시 그리지 않음)
export async function generateStaticParams() { return []; }

export async function generateMetadata({ params }) {
  const s = await getSermon((await params).id);
  return s ? { title: s.title?.trim() } : {};
}

export default async function SermonPage({ params }) {
  const { id } = await params;
  const s = await getSermon(id);
  if (!s) notFound();
  const [d6, worship] = await Promise.all([sermonD6Cards(s.d6), sermonWorship(s)]);

  return (
    <>
      <Header />
      <main className="wrap narrow">
        <div className="label">{s.kind} · {s.series}</div>
        <h1 className="serif page-title">{s.title}</h1>
        <div className="date">{fmtDate(s.date)} · {s.passage} · {s.preacher}</div>
        {worship && <p><Link href={`/events/${worship.id}`} className="back">{worship.title} 안내와 포스터 →</Link></p>}

        {s.video ? (
          <div className="video">
            <iframe src={`https://www.youtube.com/embed/${s.video}`} title={s.title} allowFullScreen loading="lazy" />
          </div>
        ) : s.cover && (
          <figure className="sthumb">
            <img src={`/api/cover/${s.id}`} alt={s.title} />
            <figcaption>설교 영상은 예배 후에 올라옵니다</figcaption>
          </figure>
        )}

        {s.scripture && (
          <div className="panel t-read il-bible">
            <h3>본문 <small>{s.scripture.head || s.passage}</small></h3>
            <ol className="il-verses">
              {s.scripture.verses.map((v, i) => v.sub ? <li key={i} className="il-sub">{v.t}</li> : <li key={i}><sup>{v.n}</sup>{v.t}</li>)}
            </ol>
          </div>
        )}

        {s.summary && <div className="panel t-read"><h3>설교 요약</h3><p>{s.summary}</p></div>}

        {s.questions?.length > 0 && (
          <div className="panel t-memory">
            <h3>적용 질문</h3>
            <div className="il-q"><QuestionList questions={s.questions} prefix="" /></div>
          </div>
        )}

        {s.prayers?.length > 0 && (
          <div className="panel t-read">
            <h3>기도제목</h3>
            <ol className="prayers">{s.prayers.map((p, i) => <li key={i}>{p}</li>)}</ol>
          </div>
        )}

        {d6.length > 0 && (
          <div className="panel t-memory" id="memory">
            <h3>새김D6 암송</h3>
            <MemoryCards cards={d6} />
          </div>
        )}

        <div className="panel t-comment">
          <h3>은혜를 나눕니다</h3>
          <Comments target={`sermon:${s.id}`} label={s.title} />
        </div>

        <div className="pn"><Link href={`/d/${s.date}`}>‹ 이 날의 홈</Link><span /><span /></div>
        <Footer />
      </main>
    </>
  );
}
