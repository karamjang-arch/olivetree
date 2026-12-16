import Header from "../../components/Header";
import Footer from "../../components/Footer";
import EventCard from "../../components/EventCard";
import { eventsNow, eventsArchive } from "../../lib/content";
import EventArchive from "../../components/EventArchive";

export const revalidate = 86400;
export const metadata = { title: "행사 갤러리", robots: { index: false, follow: false } };

export default async function Events() {
  const [{ now, today }, archive] = await Promise.all([eventsNow(), eventsArchive()]);
  const m = Number(today.slice(5, 7));
  return (
    <>
      <Header />
      <main className="wrap ev-wrap">
        <div className="ev-head"><small>EVENTS · 행사 갤러리</small><h1>{m}월과 다가오는 행사</h1><p>이번 달 행사와 앞으로 2주 안의 행사를 모았습니다.</p></div>
        {now.length > 0 ? (
          <div className="ev-grid">{now.map((e) => <EventCard key={e.id} e={e} today={today} />)}</div>
        ) : (
          <p className="ev-empty">이번 달과 앞으로 2주 안에 올라온 행사가 아직 없습니다.</p>
        )}
        <EventArchive list={archive} today={today} />
      </main>
      <Footer />
    </>
  );
}
