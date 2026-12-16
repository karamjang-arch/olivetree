import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import ChurchCalendar from "../../../components/ChurchCalendar";
import { churchCalendar } from "../../../lib/content";

export const revalidate = 86400;
export default async function Cal() {
  const { items, today } = await churchCalendar();
  return (
    <>
      <Header />
      <main className="cx cx-page" data-sec="life">
        <div className="cx-ph"><small>CALENDAR</small><h1>교회 일정</h1><p>예배와 모임, 행사, 설교와 통독을 한 달력에서 봅니다. 날짜를 누르면 그날 일정이 나옵니다.</p></div>
        <section><ChurchCalendar items={items} today={today} /></section>
      </main>
      <Footer />
    </>
  );
}
