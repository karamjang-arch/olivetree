import { notFound } from "next/navigation";
import Footer from "../../../../components/Footer";
import Link from "next/link";
import GrammarSentences from "../../../../components/GrammarSentences";
import GrammarQuiz from "../../../../components/GrammarQuiz";
import GrammarPromptCopy from "../../../../components/GrammarPromptCopy";
import { unitByKey, sentencesForUnitDirect, quizForUnitDirect, expressionsForUnitDirect } from "../../../../lib/grammar";

export const revalidate = 3600;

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

export default async function GrammarUnitDetailPage({ params }) {
  const { key } = await params;
  const unit = await unitByKey(key);
  if (!unit) notFound();

  const [rawSentences, rawQuiz, expressions] = await Promise.all([
    sentencesForUnitDirect(unit._pid),
    quizForUnitDirect(unit._pid),
    expressionsForUnitDirect(unit._pid),
  ]);

  const SRC_ORDER = { Murphy: 0, MySermon: 1, NKJV: 2, Keller: 3 };
  const sorted = [...rawSentences].sort(
    (a, b) => (SRC_ORDER[a.Source] ?? 9) - (SRC_ORDER[b.Source] ?? 9) || b.Priority - a.Priority
  );

  const murphySentences = sorted.filter((s) => s.Source === "Murphy");
  const sermonSentences = sorted.filter((s) => s.Source === "MySermon");
  const nkjvSentences = sorted.filter((s) => s.Source === "NKJV");
  const kellerSentences = sorted.filter((s) => s.Source === "Keller");
  const quiz = attachKoHints(rawQuiz, nkjvSentences);

  return (
    <>
      <main className="wrap narrow sv" data-sec="grow">
        <div className="sv-ph">
          <div className="label">{unit.Category} · {unit.Book} Unit {unit.UnitNo}</div>
          <h1 className="serif page-title">{unit.Title}</h1>
        </div>
        <div className="sv-body">
          <div className="pn" style={{ marginBottom: 16 }}>
            <Link href="/grammar/units">← 전체 유닛</Link>
          </div>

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

          {quiz.length > 0 && (
            <div className="panel t-quiz">
              <details className="quizbox">
                <summary>Quiz · {quiz.length}</summary>
                <GrammarQuiz items={quiz} />
              </details>
            </div>
          )}

          {expressions.length > 0 && (
            <div className="panel">
              <h3>Expressions</h3>
              <div className="gr-expr-list">
                {expressions.map((ex) => (
                  <div key={ex.Key} className="card" style={{ padding: "14px 16px" }}>
                    <strong>{ex.Expression}</strong>{" "}
                    <span style={{ color: "var(--muted)", fontSize: 14 }}>{ex.Ko}</span>
                    {ex.NuanceKo && <div style={{ fontSize: 13, color: "#3d4636", marginTop: 6 }}>{ex.NuanceKo}</div>}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="panel">
            <h3>Speaking</h3>
            <GrammarPromptCopy unit={unit} sentences={sorted} />
          </div>
        </div>
        <Footer />
      </main>
    </>
  );
}
