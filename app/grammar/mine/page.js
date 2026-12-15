import { cookies } from "next/headers";
import Footer from "../../../components/Footer";
import Link from "next/link";
import GrammarSentences from "../../../components/GrammarSentences";
import { grSentences, grUnits } from "../../../lib/grammar";

export const dynamic = "force-dynamic";
export const metadata = { title: "내 설교 문장 · Grammar in Use" };

export default async function GrammarMinePage() {
  const store = await cookies();
  if (store.get("grammar_ok")?.value !== "1") return null;

  const [sentences, units] = await Promise.all([grSentences(), grUnits()]);
  const mine = sentences.filter((s) => s.Source === "MySermon");
  const unitMap = Object.fromEntries(units.map((u) => [u.Key, u]));

  const byUnit = {};
  for (const s of mine) {
    if (!byUnit[s.Unit]) byUnit[s.Unit] = [];
    byUnit[s.Unit].push(s);
  }

  return (
    <>
      <main className="wrap narrow sv" data-sec="grow">
        <div className="sv-ph">
          <div className="label">Grammar in Use</div>
          <h1 className="serif page-title">내 설교 문장</h1>
          {mine.length > 0 && <p style={{ color: "var(--muted)", fontSize: 15, marginTop: 6 }}>{mine.length}문장</p>}
        </div>
        <div className="sv-body">
          <div className="pn" style={{ marginBottom: 24 }}><Link href="/grammar">← 홈</Link></div>
          {mine.length === 0 ? (
            <div className="panel" style={{ textAlign: "center", padding: "40px 24px" }}>
              <p style={{ color: "var(--muted)" }}>설교 문장이 아직 없습니다. 노션 적재 후 열립니다.</p>
            </div>
          ) : (
            Object.entries(byUnit).map(([uk, sents]) => {
              const unit = unitMap[uk];
              return (
                <div key={uk} className="panel t-text">
                  <h3>
                    <Link href={`/grammar/units/${uk}`} style={{ color: "inherit", textDecoration: "none" }}>
                      {unit ? unit.Title : uk}
                    </Link>
                  </h3>
                  <GrammarSentences sentences={sents} />
                </div>
              );
            })
          )}
        </div>
        <Footer />
      </main>
    </>
  );
}
