import { cookies } from "next/headers";
import Footer from "../../../components/Footer";
import Link from "next/link";
import { grExpressions } from "../../../lib/grammar";

export const dynamic = "force-dynamic";
export const metadata = { title: "표현 은행 · Grammar in Use" };

const DOMAIN_LABEL = { Sermon: "설교", Conversation: "회화", Prayer: "기도" };

export default async function GrammarExpressionsPage({ searchParams }) {
  const store = await cookies();
  if (store.get("grammar_ok")?.value !== "1") return null;

  const sp = await searchParams;
  const domain = sp?.domain || "all";
  const fn = sp?.fn || "all";

  const all = await grExpressions();

  if (all.length === 0) {
    return (
      <>
        <main className="wrap narrow sv" data-sec="grow">
          <div className="sv-ph">
            <div className="label">Grammar in Use</div>
            <h1 className="serif page-title">표현 은행</h1>
          </div>
          <div className="sv-body">
            <div className="pn" style={{ marginBottom: 16 }}><Link href="/grammar">← 홈</Link></div>
            <div className="panel" style={{ textAlign: "center", padding: "40px 24px" }}>
              <p style={{ color: "var(--muted)" }}>표현 카드가 아직 없습니다. 노션 적재 후 열립니다.</p>
            </div>
          </div>
          <Footer />
        </main>
      </>
    );
  }

  const filtered = all.filter((e) =>
    (domain === "all" || e.Domain === domain) &&
    (fn === "all" || e.Function === fn)
  );
  const domains = [...new Set(all.map((e) => e.Domain).filter(Boolean))];
  const functions = [...new Set(all.filter((e) => domain === "all" || e.Domain === domain).map((e) => e.Function).filter(Boolean))];

  return (
    <>
      <main className="wrap narrow sv" data-sec="grow">
        <div className="sv-ph">
          <div className="label">Grammar in Use</div>
          <h1 className="serif page-title">표현 은행</h1>
          <p style={{ color: "var(--muted)", fontSize: 15, marginTop: 6 }}>{filtered.length}장</p>
        </div>
        <div className="sv-body">
          <div className="pn" style={{ marginBottom: 16 }}><Link href="/grammar">← 홈</Link></div>

          <div className="page-tabs" style={{ marginBottom: 20 }}>
            <Link href="/grammar/expressions" className={domain === "all" ? "on" : ""}>전체</Link>
            {domains.map((d) => (
              <Link key={d} href={`/grammar/expressions?domain=${d}`} className={domain === d ? "on" : ""}>{DOMAIN_LABEL[d] || d}</Link>
            ))}
          </div>

          {fn !== "all" && (
            <div style={{ marginBottom: 16 }}>
              <Link href={`/grammar/expressions${domain !== "all" ? `?domain=${domain}` : ""}`} className="btn" style={{ fontSize: 13 }}>× {fn}</Link>
            </div>
          )}
          {functions.length > 0 && fn === "all" && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
              {functions.map((f) => (
                <Link key={f} href={`/grammar/expressions?${domain !== "all" ? `domain=${domain}&` : ""}fn=${encodeURIComponent(f)}`} className="btn" style={{ fontSize: 12, padding: "4px 12px" }}>{f}</Link>
              ))}
            </div>
          )}

          <div className="gr-expr-grid">
            {filtered.map((ex) => (
              <div key={ex.Key} className="card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 17 }}>{ex.Expression}</div>
                    <div style={{ color: "var(--muted)", fontSize: 14, marginTop: 2 }}>{ex.Ko}</div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "flex-end", flexShrink: 0 }}>
                    {ex.Strength && <span className="gr-badge">{ex.Strength}</span>}
                    {ex.Register && <span className="gr-badge">{ex.Register}</span>}
                  </div>
                </div>
                {ex.Ladder && <div style={{ marginTop: 10, fontSize: 13, color: "var(--muted)" }}>↕ {ex.Ladder}</div>}
                {ex.NuanceKo && <div style={{ marginTop: 8, fontSize: 14, color: "#3d4636" }}>{ex.NuanceKo}</div>}
                {ex.Mistake && <div style={{ marginTop: 6, fontSize: 13, color: "#a0522d" }}>⚠ {ex.Mistake}</div>}
                {ex.Example && <div style={{ marginTop: 8, fontSize: 14, fontStyle: "italic", color: "var(--navy)" }}>"{ex.Example}"</div>}
              </div>
            ))}
          </div>
          {filtered.length === 0 && <div className="card empty">이 조건에 맞는 표현이 없습니다.</div>}
        </div>
        <Footer />
      </main>
    </>
  );
}
