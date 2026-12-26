import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "../../../components/Header";
import Comments from "../../../components/Comments";
import Footer from "../../../components/Footer";
import Quiz from "../../../components/Quiz";
import Calendar from "../../../components/Calendar";
import MemoryCards from "../../../components/MemoryCards";
import { chaptersFor } from "../../../lib/scripture";
import {
  getHoneyDay, honeyAudio, honeyNeighbors, honeyMemoryCards, honeyCalendarLinks, calendarEvents, todayKey, fmtDate,
} from "../../../lib/content";

export const revalidate = 86400;
// 배포 때 미리 만들지 않고 처음 열릴 때 만든다(날짜 화면 수백 개를 한꺼번에 만들면 노션 요청 제한에 걸려 배포가 실패한다)
export async function generateStaticParams() { return []; }

export async function generateMetadata({ params }) {
  const { date } = await params;
  return { title: `${fmtDate(date)} · 꿀보다성경` };
}

export default async function HoneyPage({ params }) {
  const { date } = await params;
  const day = await getHoneyDay(date);
  if (!day) notFound();
  const [audio, cards, events, links] = await Promise.all([honeyAudio(date), honeyMemoryCards(date, null, day.passage), calendarEvents(), honeyCalendarLinks()]);
  const { prev, next } = await honeyNeighbors(date);
  const chapters = chaptersFor(day.passage);

  return (
    <>
      <Header />
      <main className="wrap narrow sv" data-sec="grow">
        <div className="sv-ph">
          <small className="church-only">꿀보다성경 · 통독</small>
          <div className="label blog-only">통독 · 꿀보다성경</div>
          <h1 className="serif page-title">{fmtDate(date)}</h1>
        </div>
        <div className="sv-body">

        <div className="panel t-read"><h3>오늘의 읽기</h3><div className="passage">{day.passage}</div></div>

        {audio && (
          <div className="panel t-audio">
            <h3>오디오 말씀</h3>
            <div className="audio-wrap"><iframe className="audio" src={audio} title="오디오 말씀" allow="autoplay" loading="lazy" /></div>
          </div>
        )}

        {chapters.length > 0 && (
          <div className="panel t-text">
            <h3>오늘의 본문 · 개역개정</h3>
            {chapters.map((c) => (
              <details key={`${c.book}${c.chapter}`} className="chap" id={`ch-${c.book}-${c.chapter}`}>
                <summary>{c.book} {c.chapter}장</summary>
                <p className="scripture">
                  {c.verses.map((t, i) => (
                    <span key={i} id={`v-${c.book}-${c.chapter}-${i + 1}`}><sup>{i + 1}</sup>{t} </span>
                  ))}
                </p>
              </details>
            ))}
          </div>
        )}

        {cards.length > 0 && (
          <div className="panel t-memory" id="memory">
            <h3>오늘의 암송 · 새김D6</h3>
            <MemoryCards cards={cards} />
          </div>
        )}

        <div className="panel t-quiz">
          <details className="quizbox">
            <summary>꿀퀴즈 · 오늘 읽은 본문으로 푸는 {day.quiz.length}문항</summary>
            <Quiz items={day.quiz} />
          </details>
        </div>

        <div className="panel t-comment">
          <h3>오늘 읽고 나눕니다</h3>
          <Comments target={`honey:${date}`} label={`통독 ${date}`} />
        </div>

        <div className="pn">
          {prev ? <Link href={`/honey/${prev}`}>‹ 이전 날</Link> : <span />}
          <Link href={`/d/${date}`}>이 날의 홈</Link>
          {next ? <Link href={`/honey/${next}`}>다음 날 ›</Link> : <span />}
        </div>

        <section className="block" id="calendar">
          <div className="label">Calendar</div>
          <h2>통독 달력</h2>
          <Calendar events={events} today={todayKey()} selected={date} mode="honey" links={links} />
        </section>
        </div>
        <Footer />
      </main>
    </>
  );
}
