import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import GrammarSentences from "../../../components/GrammarSentences";
import GrammarQuiz from "../../../components/GrammarQuiz";
import GrammarCalendar from "../../../components/GrammarCalendar";
import GrammarPromptCopy from "../../../components/GrammarPromptCopy";
import {
  todayKey, unitForDate, sentencesForUnit, quizForUnit,
  expressionsForUnit, grammarNeighbors, monthDates, daysBetween,
  GRAMMAR_START, grUnits,
} from "../../../lib/grammar";

export const revalidate = 300;
export const dynamic = "force-dynamic";

function fmtDate(d) {
  if (!d) return "";
  const [y, m, day] = d.split("-");
  const months = ["1월","2월","3월","4월","5월","6월","7월","8월","9월","10월","11월","12월"];
  return `${y}년 ${months[+m - 1]} ${+day}일`;
}

function ExpressionCard({ ex }) {
  return (
    <div className="card" style={{ padding: "18px 20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 17 }}>{ex.Expression}</div>
          <div style={{ color: "var(--muted)", fontSize: 14, marginTop: 3 }}>{ex.Ko}</div>
        </div>
        <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
          {ex.Domain && <span className="gr-badge">{ex.Domain}</span>}
          {ex.Function && <span className="gr-badge gr-badge-fn">{ex.Function}</span>}
        </div>
      </div>
      {ex.NuanceKo && <div style={{ marginTop: 10, fontSize: 14, color: "#3d4636" }}>{ex.NuanceKo}</div>}
      {ex.Mistake && <div style={{ marginTop: 6, fontSize: 13, color: "var(--muted)" }}>⚠ {ex.Mistake}</div>}
      {ex.Example && <div style={{ marginTop: 8, fontSize: 14, fontStyle: "italic", color: "var(--navy)" }}>"{ex.Example}"</div>}
    </div>
  );
}

export default async function GrammarDatePage({ params }) {
  const { date } = await params;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) notFound();

  const unit = await unitForDate(date);
  if (!unit) {
    return (
      <>
        <Header />
        <main className="wrap narrow" style={{ paddingTop: 48 }}>
          <div className="panel" style={{ textAlign: "center", padding: "48px 24px" }}>
            <h2 className="serif" style={{ marginBottom: 12 }}>준비 중입니다</h2>
            <p style={{ color: "var(--muted)" }}>이 날의 유닛이 아직 없습니다.</p>
            <Link href="/grammar" className="btn" style={{ marginTop: 20 }}>홈으로</Link>
          </div>
          <Footer />
        </main>
      </>
    );
  }

  const today = todayKey();
  const [sentences, quiz, expressions, { prev, next }] = await Promise.all([
    sentencesForUnit(unit.Key),
    quizForUnit(unit.Key),
    expressionsForUnit(unit.Key),
    grammarNeighbors(date),
  ]);

  const murphySentences = sentences.filter((s) => s.Source === "Murphy");
  const sermonSentences = sentences.filter((s) => s.Source === "MySermon");
  const nkjvSentences = sentences.filter((s) => s.Source === "NKJV");
  const kellerSentences = sentences.filter((s) => s.Source === "Keller");
  const memorizeSentences = sentences.filter((s) => s.Priority === 3);

  const [y, m] = date.split("-").map(Number);
  const datesInMonth = monthDates(y, m);
  const allUnits = await grUnits();
  const pastorUnits = allUnits
    .filter((u) => u.Track.includes("Pastor"))
    .sort((a, b) => (a.Order || 0) - (b.Order || 0));
  const unitsByDate = {};
  for (const d of datesInMonth) {
    const diff = daysBetween(GRAMMAR_START, d);
    if (diff >= 0 && pastorUnits.length) unitsByDate[d] = pastorUnits[diff % pastorUnits.length];
  }

  const dayNum = daysBetween(GRAMMAR_START, date) + 1;

  return (
    <>
      <Header />
      <main className="wrap narrow sv" data-sec="grow">
        <div className="sv-ph">
          <small className="church-only">그래마 연습실</small>
          <div className="label blog-only">Grammar Practice Room · Day {dayNum}</div>
          <h1 className="serif page-title">{fmtDate(date)}</h1>
          <h2 style={{ margin: "4px 0 0", fontSize: 20, fontWeight: 600 }}>{unit.Title}</h2>
          <div style={{ color: "var(--muted)", fontSize: 14, marginTop: 4 }}>{unit.Category} · {unit.Book} Unit {unit.UnitNo}</div>
        </div>
        <div className="sv-body">

          {/* 1-2. 포인트 + 흔한 실수 */}
          <div className="panel t-read">
            <h3>오늘의 포인트</h3>
            <p style={{ lineHeight: 1.75, marginTop: 0 }}>{unit.PointKo}</p>
            {unit.PitfallKo && (
              <>
                <h3 style={{ marginTop: 18 }}>흔한 실수</h3>
                <div style={{ fontSize: 15, lineHeight: 1.75, whiteSpace: "pre-line" }}>{unit.PitfallKo}</div>
              </>
            )}
          </div>

          {/* 3. 오디오 */}
          {unit.AudioUrl && (
            <div className="panel t-audio">
              <h3>오디오</h3>
              <div className="audio-wrap">
                <iframe className="audio" src={unit.AudioUrl} title="유닛 오디오" allow="autoplay" loading="lazy" />
              </div>
            </div>
          )}

          {/* 4. 용례 — 없으면 패널 자체를 생략 */}
          {murphySentences.length > 0 && (
            <div className="panel"><h3>회화 예문 · EGU</h3><GrammarSentences sentences={murphySentences} /></div>
          )}
          {sermonSentences.length > 0 && (
            <div className="panel t-text"><h3>내 설교</h3><GrammarSentences sentences={sermonSentences} /></div>
          )}
          {nkjvSentences.length > 0 && (
            <div className="panel t-memory"><h3>성경 · NKJV</h3><GrammarSentences sentences={nkjvSentences} /></div>
          )}
          {kellerSentences.length > 0 && (
            <div className="panel"><h3>Keller</h3><GrammarSentences sentences={kellerSentences} /></div>
          )}

          {/* 5. 암송 */}
          {memorizeSentences.length > 0 && (
            <div className="panel t-memory">
              <h3>오늘의 암송 · {memorizeSentences.length}개</h3>
              <GrammarSentences sentences={memorizeSentences} initialLevel={1} />
            </div>
          )}

          {/* 6. 퀴즈 */}
          <div className="panel t-quiz">
            <details className="quizbox">
              <summary>꿀퀴즈{quiz.length > 0 ? ` · ${quiz.length}문항` : ""}</summary>
              <GrammarQuiz items={quiz} />
            </details>
          </div>

          {/* 7. 표현 카드 */}
          {expressions.length > 0 && (
            <div className="panel">
              <h3>오늘의 표현 카드 · {expressions.length}장</h3>
              <div className="gr-expr-list">
                {expressions.slice(0, 3).map((ex) => <ExpressionCard key={ex.Key} ex={ex} />)}
              </div>
            </div>
          )}

          {/* 8. 말하기 미션 */}
          <div className="panel">
            <h3>말하기 미션</h3>
            <p style={{ fontSize: 15, lineHeight: 1.7, marginTop: 0 }}>
              오늘의 문법 <strong>{unit.Title}</strong>을 사용해서 짧은 문장 3개를 말해 보세요.
            </p>
            <GrammarPromptCopy unit={unit} sentences={sentences} />
          </div>

          {/* 9. 앞뒤 이동 + 달력 */}
          <div className="pn">
            {prev ? <Link href={`/grammar/${prev}`}>‹ 이전 날</Link> : <span />}
            <Link href="/grammar">홈</Link>
            {next ? <Link href={`/grammar/${next}`}>다음 날 ›</Link> : <span />}
          </div>

          <section className="block" id="calendar">
            <div className="label">Calendar</div>
            <h2>달력</h2>
            <GrammarCalendar unitsByDate={unitsByDate} today={today} selected={date} />
          </section>

        </div>
        <Footer />
      </main>
    </>
  );
}
