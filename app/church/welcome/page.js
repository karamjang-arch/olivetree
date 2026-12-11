import Link from "next/link";
import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import Calling from "../../embed/calling/page";
import { PAGES } from "../../../lib/church";

export default function Welcome() {
  return (
    <>
      <Header />
      <div className="cx-welcome" data-sec="new">
        <Calling />
        <div className="cx-next">
          <Link href={PAGES.gospel}><small>새가족 과정</small><b>가스펠 스토리</b><span>창조 · 타락 · 구속 · 회복, 복음의 큰 이야기</span></Link>
          <Link href={PAGES.discipleship}><small>양육</small><b>일대일 양육 · 양육 신청</b><span>이번 학기 과정 살펴보기</span></Link>
          <Link href={PAGES.settle}><small>정착</small><b>정착 안내</b><span>웨스트 라파예트 생활 정보</span></Link>
        </div>
      </div>
      <Footer />
    </>
  );
}
