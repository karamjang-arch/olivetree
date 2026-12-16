import { cookies } from "next/headers";
import { Suspense } from "react";
import Link from "next/link";
import Footer from "../../../components/Footer";
import GrammarPromptCopy from "../../../components/GrammarPromptCopy";
import GrammarExpressionCard from "../../../components/GrammarExpressionCard";
import { SlowToggle } from "../../../components/SpeakButton";
import { grUnits, grExpressions, sentencesForUnitDirect, todayKey, GRAMMAR_START, daysBetween } from "../../../lib/grammar";

const KIDS_FN_LABELS = {
  "Greeting": "인사·친구 사귀기",
  "Question": "질문하기",
  "Encourage": "응원하기",
  "Suggestion": "제안하기",
  "Opinion": "내 생각 말하기",
  "Topic-Change": "화제 바꾸기",
  "Apologize": "사과하기",
  "Request": "부탁하기",
  "Comfort": "위로하기",
  "Refusal": "거절하기",
  "Agree-Disagree": "동의·반대",
  "Clarify": "다시 묻기",
  "Thanks": "고마워",
  "Filler": "말 이을 때",
  "Faith": "신앙",
  "Meal": "식사 자리",
};

const PASTORAL_TERMS = ["심방", "새가족", "설교"];
function hasPastoralTerm(ex) {
  const text = [ex.Expression, ex.Ko, ex.NuanceKo, ex.Mistake, ex.Example, ex.Domain, ex.Function].filter(Boolean).join(" ");
  return PASTORAL_TERMS.some((t) => text.includes(t));
}

export const dynamic = "force-dynamic";
export const metadata = { title: "아이들 · Grammar in Use" };

async function KidsGeminiButton({ unit }) {
  const sentences = await sentencesForUnitDirect(unit._pid);
  return <GrammarPromptCopy unit={unit} sentences={sentences} kids />;
}

export default async function GrammarKidsPage() {
  const store = await cookies();
  if (store.get("grammar_ok")?.value !== "1") return null;

  const [all, allExprs] = await Promise.all([grUnits(), grExpressions()]);
  const kidsUnits = all
    .filter((u) => u.Track.includes("Kids"))
    .sort((a, b) => (a.Order || 0) - (b.Order || 0));

  const kidsExprs = allExprs
    .filter((ex) => ex.Track.includes("Kids"))
    .filter((ex) => !hasPastoralTerm(ex))
    .filter((ex) => ex.Function in KIDS_FN_LABELS);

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
            <>
              <Link href={`/grammar/units/${todayUnit.Key}`} className="panel gr-today-card" style={{ textDecoration: "none", display: "block", marginBottom: 16 }}>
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
              <div className="panel">
                <Suspense fallback={null}>
                  <KidsGeminiButton unit={todayUnit} />
                </Suspense>
              </div>
            </>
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

          {kidsExprs.length > 0 && (
            <section className="block">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                <div>
                  <div className="label">표현 · {kidsExprs.length}</div>
                  <h2 style={{ margin: "4px 0 0" }}>말하기 표현</h2>
                </div>
                <SlowToggle />
              </div>
              {Object.entries(
                kidsExprs.reduce((acc, ex) => {
                  const label = KIDS_FN_LABELS[ex.Function] || ex.Function || "기타";
                  if (!acc[label]) acc[label] = [];
                  acc[label].push(ex);
                  return acc;
                }, {})
              ).map(([label, items]) => (
                <div key={label} style={{ marginBottom: 24, marginTop: 20 }}>
                  <div className="label" style={{ marginBottom: 10 }}>{label}</div>
                  <div className="gr-expr-list">
                    {items.map((ex) => <GrammarExpressionCard key={ex.Key} ex={ex} />)}
                  </div>
                </div>
              ))}
            </section>
          )}
        </div>
        <Footer />
      </main>
    </>
  );
}
