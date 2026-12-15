import Link from "next/link";
import Footer from "../../../components/Footer";
import { grUnits, todayKey, GRAMMAR_START, daysBetween } from "../../../lib/grammar";

export const revalidate = 3600;
export const metadata = { title: "아이들 · Grammar in Use" };

export default async function GrammarKidsPage() {
  const all = await grUnits();
  const kidsUnits = all
    .filter((u) => u.Track.includes("Kids"))
    .sort((a, b) => (a.Order || 0) - (b.Order || 0));

  const today = todayKey();

  if (kidsUnits.length === 0) {
    return (
      <>
        <main className="wrap narrow sv" data-sec="grow">
          <div className="sv-ph">
            <div className="label">Grammar in Use · Kids</div>
            <h1 className="serif page-title">아이들 연습실</h1>
          </div>
          <div className="sv-body">
            <div className="pn" style={{ marginBottom: 24 }}><Link href="/grammar">← 홈</Link></div>
            <div className="panel" style={{ textAlign: "center", padding: "40px 24px" }}>
              <h3>준비 중</h3>
              <p style={{ lineHeight: 1.75, color: "var(--muted)" }}>아이들 유닛을 준비하고 있습니다.</p>
            </div>
          </div>
          <Footer />
        </main>
      </>
    );
  }

  const diff = daysBetween(GRAMMAR_START, today);
  const todayUnit = diff >= 0 ? kidsUnits[diff % kidsUnits.length] : null;

  return (
    <>
      <main className="wrap narrow sv" data-sec="grow">
        <div className="sv-ph">
          <div className="label">Grammar in Use · Kids</div>
          <h1 className="serif page-title">아이들 연습실</h1>
          <p style={{ color: "var(--muted)", fontSize: 15, marginTop: 6 }}>{kidsUnits.length}개 유닛</p>
        </div>
        <div className="sv-body">
          <div className="pn" style={{ marginBottom: 24 }}><Link href="/grammar">← 홈</Link></div>

          {todayUnit && (
            <Link href={`/grammar/units/${todayUnit.Key}`} className="panel gr-today-card" style={{ textDecoration: "none", display: "block", marginBottom: 20 }}>
              <div className="label">Today · {today}</div>
              <h2 className="serif" style={{ margin: "8px 0 6px" }}>{todayUnit.Title}</h2>
              <div className="gr-category">{todayUnit.Category}</div>
              {todayUnit.PointKo && (
                <p style={{ margin: "12px 0 0", fontSize: 15, lineHeight: 1.7, color: "var(--ink)" }}>
                  {todayUnit.PointKo.slice(0, 80)}{todayUnit.PointKo.length > 80 ? "…" : ""}
                </p>
              )}
              <div style={{ marginTop: 16, color: "var(--navy)", fontWeight: 600, fontSize: 15 }}>오늘 공부하기 →</div>
            </Link>
          )}

          <section className="block">
            <div className="label">전체 유닛</div>
            <div className="gr-unit-grid">
              {kidsUnits.map((u) => (
                <Link key={u.Key} href={`/grammar/units/${u.Key}`} className="card gr-unit-card">
                  <div className="gr-unit-no">{u.UnitNo}</div>
                  <div className="gr-unit-title">{u.Title}</div>
                  {u.SermonFreq && <div className="gr-unit-freq">{u.SermonFreq}</div>}
                </Link>
              ))}
            </div>
          </section>
        </div>
        <Footer />
      </main>
    </>
  );
}
