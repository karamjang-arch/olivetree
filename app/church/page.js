import Link from "next/link";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import ChurchHero from "../../components/ChurchHero";
import ReviewVideo from "../../components/ReviewVideo";
import IntroVideo from "../../components/IntroVideo";
import Week from "../embed/home/page";
import Links from "../embed/links/page";
import { PAGES } from "../../lib/church";
import { WeekStrip } from "../../components/ChurchCalendar";
import { churchCalendar } from "../../lib/content";

export const revalidate = 86400;

export default async function Home() {
  const { items, today } = await churchCalendar();
  return (
    <>
      <Header />
      <main className="cx">
        <ChurchHero today={today} />
        <section className="cx-sec cx-pn"><div className="cx-h"><small>THIS WEEK</small><h2>이번 주 퍼듀교회</h2></div><Week /><div className="cx-wk"><div className="cx-wkh"><b>이번 주 일정</b><Link href={PAGES.calendar}>전체 달력 보기 <span>→</span></Link></div><WeekStrip items={items} today={today} /></div></section>
        <ReviewVideo today={today} />
        <section className="cx-sec cx-pn sand"><div><div className="cx-h"><small>QUICK LINKS</small><h2>바로가기</h2></div><Links /></div></section>
        <section className="cx-sec cx-rooted"><IntroVideo part="rooted" today={today} /></section>
        <section className="cx-sec">
          <Link href={PAGES.missionfund} className="cx-mf">
            <img src="/church/mf-banner.jpg" alt="" />
            <div><small>MISSION FUND</small><b>작은 후원, 큰 기적</b><span>다음 세대를 세우는 퍼듀교회 미션펀드 →</span></div>
          </Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
