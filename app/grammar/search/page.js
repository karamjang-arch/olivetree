import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import Link from "next/link";
import { grUnits, grSentences, grExpressions } from "../../../lib/grammar";

export const revalidate = 300;
export const metadata = { title: "검색 · 그래마 연습실" };

export default async function GrammarSearchPage({ searchParams }) {
  const sp = await searchParams;
  const q = (sp?.q || "").trim().toLowerCase();

  let unitResults = [], sentResults = [], exprResults = [];

  if (q.length >= 2) {
    const [units, sentences, expressions] = await Promise.all([grUnits(), grSentences(), grExpressions()]);
    unitResults = units.filter((u) =>
      u.Title?.toLowerCase().includes(q) ||
      u.Category?.toLowerCase().includes(q) ||
      u.PointKo?.toLowerCase().includes(q)
    );
    sentResults = sentences.filter((s) =>
      s.En?.toLowerCase().includes(q) ||
      s.Ko?.toLowerCase().includes(q) ||
      s.SourceRef?.toLowerCase().includes(q)
    );
    exprResults = expressions.filter((e) =>
      e.Expression?.toLowerCase().includes(q) ||
      e.Ko?.toLowerCase().includes(q) ||
      e.NuanceKo?.toLowerCase().includes(q)
    );
  }

  const total = unitResults.length + sentResults.length + exprResults.length;

  return (
    <>
      <Header />
      <main className="wrap narrow sv" data-sec="grow">
        <div className="sv-ph">
          <div className="label">Grammar Practice Room</div>
          <h1 className="serif page-title">검색</h1>
        </div>
        <div className="sv-body">
          <div className="pn" style={{ marginBottom: 24 }}>
            <Link href="/grammar">← 홈</Link>
          </div>

          <form method="get" action="/grammar/search" style={{ marginBottom: 24 }}>
            <input
              type="search"
              name="q"
              defaultValue={sp?.q || ""}
              placeholder="유닛명, 예문, 표현 검색…"
              style={{ width: "100%", padding: "12px 16px", borderRadius: 12, border: "1px solid var(--line)", font: "inherit", fontSize: 16, boxSizing: "border-box" }}
            />
          </form>

          {q.length >= 2 && (
            <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 20 }}>"{sp?.q}" 검색 결과 {total}건</p>
          )}

          {unitResults.length > 0 && (
            <section className="block">
              <div className="label">유닛 {unitResults.length}건</div>
              <div className="gr-unit-grid">
                {unitResults.map((u) => (
                  <Link key={u.Key} href={`/grammar/units/${u.Key}`} className="card gr-unit-card">
                    <div className="gr-unit-no">{u.UnitNo}</div>
                    <div className="gr-unit-title">{u.Title}</div>
                    <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>{u.Category}</div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {sentResults.length > 0 && (
            <section className="block">
              <div className="label">문장 {sentResults.length}건</div>
              <div className="gr-sent-list">
                {sentResults.map((s) => (
                  <div key={s.Key} className="card" style={{ padding: "14px 18px" }}>
                    <div style={{ fontWeight: 600 }}>{s.En}</div>
                    {s.Ko && <div style={{ color: "var(--muted)", fontSize: 14, marginTop: 4 }}>{s.Ko}</div>}
                    <div style={{ fontSize: 13, color: "var(--accent)", marginTop: 6 }}>
                      {s.Source} · {s.SourceRef} ·{" "}
                      <Link href={`/grammar/units/${s.Unit}`}>{s.Unit}</Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {exprResults.length > 0 && (
            <section className="block">
              <div className="label">표현 {exprResults.length}건</div>
              <div className="gr-expr-list">
                {exprResults.map((ex) => (
                  <div key={ex.Key} className="card" style={{ padding: "14px 18px" }}>
                    <strong>{ex.Expression}</strong>{" "}
                    <span style={{ color: "var(--muted)", fontSize: 14 }}>{ex.Ko}</span>
                    {ex.NuanceKo && <div style={{ fontSize: 13, color: "#3d4636", marginTop: 4 }}>{ex.NuanceKo}</div>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {q.length >= 2 && total === 0 && (
            <div className="card empty">검색 결과가 없습니다.</div>
          )}
        </div>
        <Footer />
      </main>
    </>
  );
}
