import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import ChIcon from "../../../components/ChIcon";
import { FORMS } from "../../../lib/church";

export default function Pastor() {
  return (
    <>
      <Header />
      <main className="cx cx-page cx-narrow">
        <div className="cx-ph"><small>PASTOR'S ROOM</small><h1>목양실</h1><p>기도가 필요할 때, 이야기를 나누고 싶을 때 문을 두드려 주세요. 나눠 주신 내용은 목사만 봅니다.</p></div>
        <div className="cx-pastor">
          <a href={FORMS.prayer} style={{ "--c": "#2f4766" }}>
            <span className="ic"><ChIcon name="heart" size={40} /></span>
            <b>기도제목 나누기</b><p>함께 기도하겠습니다. 이름을 밝히지 않으셔도 됩니다.</p><em>기도제목 보내기 →</em>
          </a>
          <a href={FORMS.counsel} target="_blank" rel="noopener" style={{ "--c": "#557565" }}>
            <span className="ic"><ChIcon name="talk" size={40} /></span>
            <b>상담 · 심방 신청</b><p>편한 시간을 골라 주시면 찾아뵙거나 교회에서 만납니다.</p><em>시간 정하기 →</em>
          </a>
        </div>
      </main>
      <Footer />
    </>
  );
}
