import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import GrowStages from "../../../components/GrowStages";
import { GROW_TERM, GROW_CONTACT } from "../../../lib/grow";

export const metadata = { title: "2027 양육 신청 · 퍼듀한인장로교회", description: "말씀으로 동행하는 2027. 과정을 살펴보시고 신청해 주세요." };

export default function Grow() {
  return (
    <>
      <Header />
      <main className="cx cx-page" data-sec="grow">
        <div className="cx-ph"><small>DISCIPLESHIP · {GROW_TERM}</small><h1>2027 양육 신청</h1><p>말씀으로 동행하는 2027! 과정을 살펴보시고 과정마다 있는 「신청하기」로 신청해 주세요.</p></div>
        <GrowStages />
        <p className="gw-foot">「신청하기」를 누르고 이름과 연락처를 남겨 주시면 됩니다. 어느 과정을 선택할지 모르시면 양육팀에 문의해 주세요.<b>문의 · {GROW_CONTACT}</b></p>
      </main>
      <Footer />
    </>
  );
}
