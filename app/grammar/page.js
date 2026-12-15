import { cookies } from "next/headers";
import Footer from "../../components/Footer";
import Link from "next/link";
import GrammarHome from "../../components/GrammarHome";
import { todayKey, unitForDate, weekRange } from "../../lib/grammar";

export const dynamic = "force-dynamic";
export const metadata = { title: "Grammar in Use · 홈" };

export default async function GrammarIndexPage() {
  const store = await cookies();
  if (store.get("grammar_ok")?.value !== "1") return null;

  const today = todayKey();
  const todayUnit = await unitForDate(today);

  const weekDates = weekRange(today);
  const weekUnits = await Promise.all(
    weekDates.map(async (date) => ({ date, unit: await unitForDate(date) }))
  );

  const hasData = !!todayUnit;

  return (
    <>
      <main className="wrap narrow sv" data-sec="grow">
        <div className="sv-ph">
          <h1 className="serif page-title">Grammar in Use</h1>
        </div>
        <div className="sv-body">
          {hasData ? (
            <>
              <GrammarHome today={today} weekUnits={weekUnits} todayUnit={todayUnit} />
              <nav className="gr-nav panel" style={{ marginTop: 20 }}>
                <h3>메뉴</h3>
                <div className="gr-nav-links">
                  <Link href="/grammar/units" className="btn">전체 유닛</Link>
                  <Link href="/grammar/expressions" className="btn">표현 은행</Link>
                  <Link href="/grammar/mine" className="btn">내 설교 문장</Link>
                  <Link href="/grammar/search" className="btn">검색</Link>
                  <Link href="/grammar/kids" className="btn">아이들</Link>
                </div>
              </nav>
            </>
          ) : (
            <GrammarNotReady />
          )}
        </div>
        <Footer />
      </main>
    </>
  );
}

function GrammarNotReady() {
  return (
    <div className="panel" style={{ textAlign: "center", padding: "48px 24px" }}>
      <div className="label" style={{ justifyContent: "center" }}>Grammar in Use</div>
      <h2 className="serif" style={{ margin: "12px 0 16px" }}>준비 중입니다</h2>
      <p style={{ color: "var(--muted)", lineHeight: 1.75, maxWidth: 400, margin: "0 auto" }}>
        노션 데이터베이스에 유닛이 적재되면 열립니다.
        노션 통합 연결을 확인해 주세요.
      </p>
    </div>
  );
}
