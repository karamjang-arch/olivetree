import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import Link from "next/link";
import IeumPhotos from "../../../components/IeumPhotos";
import { hasNotion, notionIeumStories } from "../../../lib/notion";

export const revalidate = 3600;
export const metadata = { title: "이음 · 퍼듀한인장로교회", description: "퍼듀교회를 거쳐 가신 가족들의 소식과 이야기를 잇습니다." };

const years = (s) => (s.from && s.to ? `${s.from}–${s.to}` : s.from ? `${s.from}–` : s.to ? `–${s.to}` : "");

export default async function Ieum() {
  let stories = [];
  if (hasNotion()) { try { stories = await notionIeumStories(); } catch (e) { console.error("ieum", e.message); } }
  return (
    <>
      <Header />
      <main className="cx cx-page cx-narrow" data-sec="life">
        <div className="cx-ph"><small>IEUM · ALUMNI</small><h1>이음</h1><p>퍼듀교회를 거쳐 가신 모든 분은 지금도 퍼듀의 가족입니다. 어디에 계시든 소식을 들려주세요. 함께 기뻐하고 함께 기도하겠습니다.</p><Link className="ie-top" href="/church/ieum/write">소식 전하러 가기</Link></div>
        {stories.length > 0 && (
          <section>
            <h2>퍼듀 가족을 소개합니다</h2>
            <div className="ie-list">
              {stories.map((s) => {
                const pic = Array.from({ length: s.photos }, (_, i) => `/api/ieum/photo/${s.id}/${i}`);
                const alt = `${s.name} 가족이 나눠 주신 사진`;
                return (
                  <article key={s.id} className="ie-card">
                    {pic[0] && <img className="ie-hero" src={pic[0]} alt={alt} />}
                    <header>
                      {years(s) && <small>{years(s)}</small>}
                      <h3>{s.name}</h3>
                      {s.group && <ul>{s.group.split(/[,·\/]/).map((g) => g.trim()).filter(Boolean).map((g) => <li key={g}>{g}</li>)}</ul>}
                    </header>
                    {s.story && <blockquote>{s.story}</blockquote>}
                    {pic.length > 1 && <IeumPhotos srcs={pic.slice(1)} alt={alt} />}
                    <dl>
                      {s.news && <div><dt>요즘은</dt><dd>{s.news}</dd></div>}
                      {s.church && <div><dt>퍼듀교회를 칭찬합니다</dt><dd>{s.church}</dd></div>}
                      {s.praise && <div><dt>이분을 칭찬합니다</dt><dd>{s.praise}</dd></div>}
                    </dl>
                    {s.sent && <footer>{s.sent}에 보내 주신 글입니다</footer>}
                  </article>
                );
              })}
            </div>
          </section>
        )}
        <section className="ie-cta">
          <h2>소식 전하기</h2>
          <p>근황과 가족사진, 기도 제목, 퍼듀교회에서의 이야기를 들려주세요. 소식지 [이음]을 받으실 주소도 여기서 알려 주실 수 있습니다.</p>
          <Link className="ie-go" href="/church/ieum/write">소식 전하러 가기</Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
