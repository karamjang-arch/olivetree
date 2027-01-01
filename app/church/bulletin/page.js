import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import { gsBulletin } from "../../../lib/gsite";

export const revalidate = 21600;
export default async function Bulletin() {
  const imgs = await gsBulletin();
  // 주보가 바뀔 때만 그림 주소가 달라지게 한다(전에는 10분마다 달라져 매번 구글에서 새로 받아 와 느렸다)
  const v = Math.floor(Date.now() / 21600000);
  return (
    <>
      <Header />
      <main className="cx cx-page" data-sec="life">
        <div className="cx-ph"><small>BULLETIN</small><h1>주보</h1><p>이번 주 예배와 교회 소식입니다. 그림을 누르면 크게 볼 수 있습니다.</p></div>
        <section className="gs-bul">
          {imgs.length ? imgs.map((u, i) => (
            <a key={i} href={`/api/gsimg?i=${i}&v=${v}`} target="_blank" rel="noopener"><img src={`/api/gsimg?i=${i}&v=${v}&w=1100`} alt={`주보 ${i + 1}쪽`} loading={i ? "lazy" : "eager"} /></a>
          )) : <p>주보를 불러오지 못했습니다. 잠시 뒤에 다시 열어 주세요.</p>}
        </section>
      </main>
      <Footer />
    </>
  );
}
