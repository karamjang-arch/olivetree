import Link from "next/link";
import { notFound } from "next/navigation";
import IntoLife from "../../../../components/IntoLife";
import { getSermon, intoLifeList } from "../../../../lib/content";

export const revalidate = 86400;
// 미리 만들지 않고, 처음 열릴 때 한 번 만들어 보관한다(빈 목록 = 요청 때마다 다시 그리지 않음)
export async function generateStaticParams() { return []; }
export const metadata = { title: "인투 라이프", robots: { index: false, follow: false } };

export default async function Page({ params }) {
  const { id } = await params;
  const list = await intoLifeList();
  if (!list.some((x) => x.id === id)) notFound();
  const s = await getSermon(id);
  return (
    <main className="wrap embed il-wrap">
      <Link href="/embed/intolife" className="back">← 이번 주 나눔으로</Link>
      <IntoLife s={s} base="/embed/intolife" embed past={list.filter((x) => x.id !== id).slice(0, 8)} />
    </main>
  );
}
