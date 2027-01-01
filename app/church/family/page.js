import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import FamilyWorship from "../../../components/FamilyWorship";
import { familyDays, churchToday } from "../../../lib/family";

export const revalidate = 3600;
export const metadata = { title: "올리브 테이블 · 오늘의 가정예배 · 퍼듀한인장로교회", description: "하루 한 번, 온 가족이 함께 읽고 나누고 기도합니다." };

export default function Family() {
  return (
    <>
      <Header />
      <main className="cx cx-page cx-narrow" data-sec="word">
        <FamilyWorship days={familyDays()} today={churchToday()} />
      </main>
      <Footer />
    </>
  );
}
