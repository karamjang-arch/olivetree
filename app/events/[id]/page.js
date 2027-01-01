import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import Blocks, { AlbumButton, isAlbum, isForm } from "../../../components/Blocks";
import { when } from "../../../components/EventCard";
import { eventGet, todayKey, worshipSermon } from "../../../lib/content";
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
  // 신청: 노션 「신청 받기」면 홈페이지 신청서, 본문에 구글 신청서 북마크가 있으면 그 신청서로 잇는다(「신청 마감」까지)
  const form = (e.blocks || []).map((b) => (b.type === "bookmark" ? b.bookmark?.url : "")).find(isForm);
  const hasApply = e.apply || Boolean(form);
  const sermon = await worshipSermon(e);
  const open = applyOpen({ ...e, apply: hasApply }, todayKey());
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
        {sermon && <div className="ev-apply"><span>이 예배의 설교 영상과 요약이 있습니다</span><Link href={`/sermon/${sermon.id}`}>설교 보기</Link></div>}
        {(e.cover || e.poster) && !(e.blocks || []).some((b) => b.type === "image") && <figure className="ev-hero"><img src={e.cover ? `/api/cover/${e.id}` : `/api/poster/${e.id}?full=1&v=${e.v}`} alt={e.cover ? "" : `${e.title} 포스터`} /></figure>}
        {hasApply && <ApplyBar e={e} open={open} form={e.apply ? "" : form} />}
        <article className="post md ev-post"><Blocks blocks={e.blocks} ev /></article>
        {hasApply && open && (e.blocks || []).length > 4 && <ApplyBar e={e} open form={e.apply ? "" : form} />}
        </div>
      </main>
      <Footer />
    </>
  );
}

// 신청 받는 행사에만 나타나는 신청 버튼(교회·블로그 모드 공용)
function ApplyBar({ e, open, form }) {
  const due = `${Number(e.due.slice(5, 7))}월 ${Number(e.due.slice(8, 10))}일`;
  return open
    ? <div className="ev-apply"><span>{due}까지 신청을 받습니다</span>{form ? <a href={form} target="_blank" rel="noreferrer">신청하기</a> : <Link href={`/church/apply/${e.id}`}>신청하기</Link>}</div>
    : <div className="ev-apply off"><span>신청이 마감되었습니다</span></div>;
}
