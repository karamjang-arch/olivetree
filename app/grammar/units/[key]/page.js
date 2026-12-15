import { notFound } from "next/navigation";
import Header from "../../../../components/Header";
import Footer from "../../../../components/Footer";
import Link from "next/link";
import GrammarSentences from "../../../../components/GrammarSentences";
import GrammarQuiz from "../../../../components/GrammarQuiz";
import GrammarPromptCopy from "../../../../components/GrammarPromptCopy";
import { unitByKey, sentencesForUnit, quizForUnit, expressionsForUnit } from "../../../../lib/grammar";

export const revalidate = 300;

export default async function GrammarUnitDetailPage({ params }) {
  const { key } = await params;
  const unit = await unitByKey(key);
  if (!unit) notFound();

  const [sentences, quiz, expressions] = await Promise.all([
    sentencesForUnit(key),
    quizForUnit(key),
    expressionsForUnit(key),
  ]);

  const murphySentences = sentences.filter((s) => s.Source === "Murphy");
  const sermonSentences = sentences.filter((s) => s.Source === "MySermon");
  const nkjvSentences = sentences.filter((s) => s.Source === "NKJV");
  const kellerSentences = sentences.filter((s) => s.Source === "Keller");

  return (
    <>
      <Header />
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
            <h3>포인트</h3>
            <p style={{ lineHeight: 1.75, marginTop: 0 }}>{unit.PointKo}</p>
            {unit.PitfallKo && (
              <>
                <h3 style={{ marginTop: 18 }}>흔한 실수</h3>
                <div style={{ fontSize: 15, lineHeight: 1.75, whiteSpace: "pre-line" }}>{unit.PitfallKo}</div>
              </>
            )}
          </div>

          {murphySentences.length > 0 && (
            <div className="panel"><h3>회화 예문</h3><GrammarSentences sentences={murphySentences} /></div>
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

          {quiz.length > 0 && (
            <div className="panel t-quiz">
              <details className="quizbox">
                <summary>퀴즈 · {quiz.length}문항</summary>
                <GrammarQuiz items={quiz} />
              </details>
            </div>
          )}

          {expressions.length > 0 && (
            <div className="panel">
              <h3>연관 표현</h3>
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
            <h3>말하기 미션</h3>
            <GrammarPromptCopy unit={unit} sentences={sentences} />
          </div>
        </div>
        <Footer />
      </main>
    </>
  );
}
