import Header from "../../components/Header";
import Footer from "../../components/Footer";
import Link from "next/link";
import GrammarHome from "../../components/GrammarHome";
import { todayKey, unitForDate, weekRange } from "../../lib/grammar";

export const dynamic = "force-dynamic";
export const metadata = { title: "그래마 연습실 · 홈" };

export default async function GrammarIndexPage() {
  const today = todayKey();
  const todayUnit = await unitForDate(today);

  const weekDates = weekRange(today);
  const weekUnits = await Promise.all(
    weekDates.map(async (date) => ({ date, unit: await unitForDate(date) }))
  );

  return (
    <>
      <Header />
      <main className="wrap narrow sv" data-sec="grow">
        <div className="sv-ph">
          <div className="label">Grammar Practice Room</div>
          <h1 className="serif page-title">그래마 연습실</h1>
        </div>
        <div className="sv-body">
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
        </div>
        <Footer />
      </main>
    </>
  );
}
