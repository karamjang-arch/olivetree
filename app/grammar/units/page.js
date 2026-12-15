import { cookies } from "next/headers";
import Footer from "../../../components/Footer";
import Link from "next/link";
import { grUnits } from "../../../lib/grammar";

export const dynamic = "force-dynamic";
export const metadata = { title: "문법 지도 · Grammar in Use" };

export default async function GrammarUnitsPage() {
  const store = await cookies();
  if (store.get("grammar_ok")?.value !== "1") return null;

  const units = await grUnits();
  const pastorUnits = units
    .filter((u) => u.Track.includes("Pastor"))
    .sort((a, b) => (a.Order || 0) - (b.Order || 0));

  const byCategory = {};
  for (const u of pastorUnits) {
    const cat = u.Category || "기타";
    if (!byCategory[cat]) byCategory[cat] = [];
    byCategory[cat].push(u);
  }

  return (
    <>
      <main className="wrap narrow sv" data-sec="grow">
        <div className="sv-ph">
          <div className="label">Grammar in Use</div>
          <h1 className="serif page-title">문법 지도</h1>
          {pastorUnits.length > 0 && (
            <p style={{ color: "var(--muted)", fontSize: 15, marginTop: 6 }}>{pastorUnits.length}개 유닛</p>
          )}
        </div>
        <div className="sv-body">
          <div className="pn" style={{ marginBottom: 24 }}>
            <Link href="/grammar">← 홈</Link>
          </div>
          {pastorUnits.length === 0 ? (
            <div className="panel" style={{ textAlign: "center", padding: "40px 24px" }}>
              <p style={{ color: "var(--muted)" }}>유닛이 아직 없습니다. 노션 적재 후 열립니다.</p>
            </div>
          ) : (
            Object.entries(byCategory).map(([cat, list]) => (
              <section key={cat} className="block">
                <div className="label">{cat}</div>
                <div className="gr-unit-grid">
                  {list.map((u) => (
                    <Link key={u.Key} href={`/grammar/units/${u.Key}`} className="card gr-unit-card">
                      <div className="gr-unit-no">{u.UnitNo}</div>
                      <div className="gr-unit-title">{u.Title}</div>
                      {u.SermonFreq && <div className="gr-unit-freq">{u.SermonFreq}</div>}
                    </Link>
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
        <Footer />
      </main>
    </>
  );
}
