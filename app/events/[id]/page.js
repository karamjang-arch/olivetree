import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import Blocks, { AlbumButton, isAlbum } from "../../../components/Blocks";
import { when } from "../../../components/EventCard";
import { eventGet, todayKey } from "../../../lib/content";
import { applyOpen } from "../../../lib/apply";

export const revalidate = 86400;
// 미리 만들지 않고, 처음 열릴 때 한 번 만들어 보관한다(빈 목록 = 요청 때마다 다시 그리지 않음)
export async function generateStaticParams() { return []; }
export async function generateMetadata({ params }) {
  const e = await eventGet((await params).id);
  return { title: e?.title, robots: { index: false, follow: false } };
}

export default async function Ev({ params }) {
  const { id } = await params;
  const e = await eventGet(id);
  if (!e) notFound();
  const album = (e.blocks || []).map((b) => (b.type === "bookmark" ? b.bookmark?.url : "")).find(isAlbum);
  const xmas = /성탄|크리스마스/.test(e.title); // 성탄 행사는 머리 섹션을 밤하늘 빛으로
  return (
    <>
      <Header />
      <main className={`wrap narrow sv ev-detail${xmas ? " xmas" : ""}`} data-sec="life">
        <div className="sv-ph">
          <Link href="/events" className="back">← 행사 갤러리</Link>
          <div className="label ev-when">{when(e)}{e.cats.length ? ` · ${e.cats.join(" · ")}` : ""}</div>
          <h1 className="serif page-title">{e.title}</h1>
          {album && <AlbumButton url={album} />}
        </div>
        <div className="sv-body">
        {e.cover && !(e.blocks || []).some((b) => b.type === "image") && <figure className="ev-hero"><img src={`/api/cover/${e.id}`} alt="" /></figure>}
        {e.apply && <ApplyBar e={e} open={applyOpen(e, todayKey())} />}
        <article className="post md ev-post"><Blocks blocks={e.blocks} ev /></article>
        {e.apply && applyOpen(e, todayKey()) && (e.blocks || []).length > 4 && <ApplyBar e={e} open />}
        </div>
      </main>
      <Footer />
    </>
  );
}

// 신청 받는 행사에만 나타나는 신청 버튼(교회·블로그 모드 공용)
function ApplyBar({ e, open }) {
  const due = `${Number(e.due.slice(5, 7))}월 ${Number(e.due.slice(8, 10))}일`;
  return open
    ? <div className="ev-apply"><span>{due}까지 신청을 받습니다</span><Link href={`/church/apply/${e.id}`}>신청하기</Link></div>
    : <div className="ev-apply off"><span>신청이 마감되었습니다</span></div>;
}
