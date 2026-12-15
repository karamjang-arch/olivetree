import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "../../../components/Footer";
import GrammarSentences from "../../../components/GrammarSentences";
import GrammarQuiz from "../../../components/GrammarQuiz";
import GrammarCalendar from "../../../components/GrammarCalendar";
import GrammarPromptCopy from "../../../components/GrammarPromptCopy";
import {
  todayKey, unitForDate, sentencesForUnitDirect, quizForUnitDirect,
  expressionsForUnitDirect, grammarNeighbors, monthDates, daysBetween,
  GRAMMAR_START, grUnits,
} from "../../../lib/grammar";

export const revalidate = 3600;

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

function ContentSkeleton() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {[80, 60, 90].map((w, i) => (
        <div key={i} className="panel" style={{ padding: "24px 20px" }}>
          <div className="gr-skeleton" style={{ height: 14, width: "35%", marginBottom: 14 }} />
          <div className="gr-skeleton" style={{ height: 13, width: `${w}%`, marginBottom: 8 }} />
          <div className="gr-skeleton" style={{ height: 13, width: `${w - 15}%`, marginBottom: 8 }} />
          <div className="gr-skeleton" style={{ height: 13, width: `${w - 25}%` }} />
        </div>
      ))}
    </div>
  );
}

function attachKoHints(quiz, nkjvSentences) {
  return quiz.map((q) => {
    if (q.Type !== "KoToEn" || !q.Prompt.includes("NKJV로 외워서")) return q;
    const ansNorm = q.Answer.trim().toLowerCase().replace(/[^a-z0-9 ]/g, "");
    const prefix = ansNorm.slice(0, 18);
    const match = nkjvSentences.find((s) => {
      const enNorm = s.En.trim().toLowerCase().replace(/[^a-z0-9 ]/g, "");
      return enNorm.startsWith(prefix) || prefix.startsWith(enNorm.slice(0, 18));
    });
    if (!match) return q;
    return { ...q, KoHint: match.Ko || match.SourceRef || null };
  });
}

async function GrammarDateContent({ unit }) {
  const SRC_ORDER = { Murphy: 0, MySermon: 1, NKJV: 2, Keller: 3 };
  const [rawSentences, rawQuiz, expressions] = await Promise.all([
    sentencesForUnitDirect(unit._pid),
    quizForUnitDirect(unit._pid),
    expressionsForUnitDirect(unit._pid),
  ]);

  const sentences = [...rawSentences].sort(
    (a, b) => (SRC_ORDER[a.Source] ?? 9) - (SRC_ORDER[b.Source] ?? 9) || b.Priority - a.Priority
  );

  const murphySentences = sentences.filter((s) => s.Source === "Murphy");
  const sermonSentences = sentences.filter((s) => s.Source === "MySermon");
  const nkjvSentences = sentences.filter((s) => s.Source === "NKJV");
  const kellerSentences = sentences.filter((s) => s.Source === "Keller");
  const memorizeSentences = sentences.filter((s) => s.Priority === 3);

  const quiz = attachKoHints(rawQuiz, nkjvSentences);

  return (
    <>
      {murphySentences.length > 0 && (
        <div className="panel"><h3>Examples · EGU</h3><GrammarSentences sentences={murphySentences} /></div>
      )}
      {sermonSentences.length > 0 && (
        <div className="panel t-text"><h3>Pastor Jang</h3><GrammarSentences sentences={sermonSentences} /></div>
      )}
      {nkjvSentences.length > 0 && (
        <div className="panel t-memory"><h3>Bible · NKJV</h3><GrammarSentences sentences={nkjvSentences} /></div>
      )}
      {kellerSentences.length > 0 && (
        <div className="panel"><h3>Keller</h3><GrammarSentences sentences={kellerSentences} /></div>
      )}

      {memorizeSentences.length > 0 && (
        <div className="panel t-memory">
          <h3>Memorize · {memorizeSentences.length}</h3>
          <GrammarSentences sentences={memorizeSentences} initialLevel={1} />
        </div>
      )}

      <div className="panel t-quiz">
        <details className="quizbox">
          <summary>Quiz{quiz.length > 0 ? ` · ${quiz.length}` : ""}</summary>
          <GrammarQuiz items={quiz} />
        </details>
      </div>

      {expressions.length > 0 && (
        <div className="panel">
          <h3>Expressions · {expressions.length}</h3>
          <div className="gr-expr-list">
            {expressions.slice(0, 3).map((ex) => <ExpressionCard key={ex.Key} ex={ex} />)}
          </div>
        </div>
      )}

      <div className="panel">
        <h3>Speaking</h3>
        <p style={{ fontSize: 15, lineHeight: 1.7, marginTop: 0 }}>
          Use <strong>{unit.Title}</strong> in 3 short sentences.
        </p>
        <GrammarPromptCopy unit={unit} sentences={sentences} />
      </div>
    </>
  );
}

async function GrammarDateCalendar({ date, today }) {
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
  return (
    <section className="block" id="calendar">
      <div className="label">Calendar</div>
      <h2>달력</h2>
      <GrammarCalendar unitsByDate={unitsByDate} today={today} selected={date} />
    </section>
  );
}

export default async function GrammarDatePage({ params }) {
  const { date } = await params;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) notFound();

  const unit = await unitForDate(date);
  if (!unit) {
    return (
      <main className="wrap narrow" style={{ paddingTop: 48 }}>
        <div className="panel" style={{ textAlign: "center", padding: "48px 24px" }}>
          <h2 className="serif" style={{ marginBottom: 12 }}>준비 중입니다</h2>
          <p style={{ color: "var(--muted)" }}>이 날의 유닛이 아직 없습니다.</p>
          <Link href="/grammar" className="btn" style={{ marginTop: 20 }}>홈으로</Link>
        </div>
        <Footer />
      </main>
    );
  }

  const today = todayKey();
  const { prev, next } = await grammarNeighbors(date);
  const dayNum = daysBetween(GRAMMAR_START, date) + 1;

  return (
    <main className="wrap narrow sv" data-sec="grow">
      <div className="sv-ph">
        <div className="label">Grammar in Use · Day {dayNum}</div>
        <h1 className="serif page-title">{fmtDate(date)}</h1>
        <h2 style={{ margin: "4px 0 0", fontSize: 20, fontWeight: 600 }}>{unit.Title}</h2>
        <div style={{ color: "var(--muted)", fontSize: 14, marginTop: 4 }}>{unit.Category} · {unit.Book} Unit {unit.UnitNo}</div>
      </div>
      <div className="sv-body">

        {/* Point + Pitfall — available immediately from unit cache */}
        <div className="panel t-read">
          <h3>Point</h3>
          <p style={{ lineHeight: 1.75, marginTop: 0 }}>{unit.PointKo}</p>
          {unit.PitfallKo && (
            <>
              <h3 style={{ marginTop: 18 }}>Watch out</h3>
              <div style={{ fontSize: 15, lineHeight: 1.75, whiteSpace: "pre-line" }}>{unit.PitfallKo}</div>
            </>
          )}
        </div>

        {/* Pronunciation — available immediately */}
        {unit.PronKo && (
          <div className="panel t-read">
            <h3>발음</h3>
            <p style={{ lineHeight: 1.75, marginTop: 0 }}>{unit.PronKo}</p>
            {unit.VideoQuery && (
              <a
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(unit.VideoQuery)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn"
                style={{ marginTop: 10, display: "inline-block" }}
              >
                쇼츠 보기
              </a>
            )}
          </div>
        )}

        {/* Audio — available immediately */}
        {unit.AudioUrl && (
          <div className="panel t-audio">
            <h3>Audio</h3>
            <div className="audio-wrap">
              <iframe className="audio" src={unit.AudioUrl} title="Unit audio" allow="autoplay" loading="lazy" />
            </div>
          </div>
        )}

        {/* Sentences / Quiz / Expressions — stream in with skeleton */}
        <Suspense fallback={<ContentSkeleton />}>
          <GrammarDateContent unit={unit} />
        </Suspense>

        {/* Navigation */}
        <div className="pn">
          {prev ? <Link href={`/grammar/${prev}`}>‹ 이전 날</Link> : <span />}
          <Link href="/grammar">홈</Link>
          {next ? <Link href={`/grammar/${next}`} prefetch={true}>다음 날 ›</Link> : <span />}
        </div>

        {/* Calendar — stream in (uses grUnits cache) */}
        <Suspense fallback={<div style={{ height: 200 }} />}>
          <GrammarDateCalendar date={date} today={today} />
        </Suspense>

      </div>
      <Footer />
    </main>
  );
}
