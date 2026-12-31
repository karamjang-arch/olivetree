import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "../../../../components/Header";
import Footer from "../../../../components/Footer";
import ApplyForm from "../../../../components/ApplyForm";
import { when } from "../../../../components/EventCard";
import { eventMeta, todayKey } from "../../../../lib/content";
import { applyOpen } from "../../../../lib/apply";

export const revalidate = 60;
export const metadata = { title: "행사 신청 · 퍼듀한인장로교회", robots: { index: false } };

const md = (k) => `${Number(k.slice(5, 7))}월 ${Number(k.slice(8, 10))}일`;

export default async function Apply({ params }) {
  const { id } = await params;
  const e = await eventMeta(id);
  if (!e || !e.apply) notFound();
  const open = applyOpen(e, todayKey());
  return (
    <>
      <Header />
      <main className="cx cx-page cx-narrow" data-sec="life">
        <div className="cx-ph">
          <small>{e.form === "생일한상" ? "BIRTHDAY TABLE" : "EVENT"} · {when(e)}</small>
          <h1>{e.title} 신청</h1>
          <p>{open ? `${md(e.due)}까지 신청을 받습니다.` : "신청이 마감되었습니다."}</p>
        </div>
        <section>
          {open ? <ApplyForm id={e.id} form={e.form} title={e.title} />
                : <p className="ap-closed">신청 기간이 지났습니다. 문의는 담당 팀이나 교회 사무실로 해 주세요.</p>}
          <p>{e.news || e.cal ? <Link href={`/events/${e.id}`} className="back">← 행사 안내로 돌아가기</Link> : <Link href="/church/grow" className="back">← 양육 안내로 돌아가기</Link>}</p>
        </section>
      </main>
      <Footer />
    </>
  );
}
