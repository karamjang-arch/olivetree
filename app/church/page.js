import Link from "next/link";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import ChurchHero from "../../components/ChurchHero";
import IntroVideo from "../../components/IntroVideo";
import Week from "../embed/home/page";
import Links from "../embed/links/page";
import { PAGES } from "../../lib/church";

export const revalidate = 300;

export default function Home() {
  return (
    <>
      <Header />
      <main className="cx">
        <ChurchHero />
        <section className="cx-sec"><div className="cx-h"><small>THIS WEEK</small><h2>이번 주 퍼듀교회</h2></div><Week /></section>
        <section className="cx-band"><div className="cx-sec"><div className="cx-h"><small>QUICK LINKS</small><h2>바로가기</h2></div><Links /></div></section>
        <section className="cx-sec cx-rooted"><IntroVideo part="rooted" /></section>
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
