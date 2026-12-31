import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import IeumForm from "../../../components/IeumForm";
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
        <div className="cx-ph"><small>IEUM · ALUMNI</small><h1>이음</h1><p>퍼듀교회를 거쳐 가신 모든 분은 지금도 퍼듀의 가족입니다. 어디에 계시든 소식을 들려주세요. 함께 기뻐하고 함께 기도하겠습니다.</p></div>
        {stories.length > 0 && (
          <section>
            <h2>퍼듀 가족 이야기</h2>
            <div className="ie-list">
              {stories.map((s) => (
                <article key={s.id} className="ie-card">
                  <header><b>{s.name}</b><small>{[years(s), s.group].filter(Boolean).join(" · ")}</small></header>
                  {s.photos > 0 && <div className="ie-pics">{Array.from({ length: Math.min(s.photos, 3) }, (_, i) => <img key={i} src={`/api/ieum/photo/${s.id}/${i}`} alt={`${s.name} 가족이 보내 주신 사진`} loading="lazy" />)}</div>}
                  {s.news && <p>{s.news}</p>}
                  {s.story && <p>{s.story}</p>}
                  {s.praise && <p className="ie-praise"><em>칭찬합니다</em>{s.praise}</p>}
                </article>
              ))}
            </div>
          </section>
        )}
        <section>
          <h2>소식 전하기</h2>
          <IeumForm />
        </section>
      </main>
      <Footer />
    </>
  );
}
