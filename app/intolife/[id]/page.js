import { notFound } from "next/navigation";
import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import IntoLife from "../../../components/IntoLife";
import { getSermon, intoLifeList } from "../../../lib/content";

export const revalidate = 86400;
// 미리 만들지 않고, 처음 열릴 때 한 번 만들어 보관한다(빈 목록 = 요청 때마다 다시 그리지 않음)
export async function generateStaticParams() { return []; }

export async function generateMetadata({ params }) {
  const s = await getSermon((await params).id);
  return { title: s ? `${s.title?.trim()} · 인투 라이프` : "인투 라이프" };
}

export default async function Page({ params }) {
  const { id } = await params;
  const list = await intoLifeList();
  if (!list.some((x) => x.id === id)) notFound();
  const s = await getSermon(id);
  return (<><Header /><main className="wrap il-wrap"><IntoLife s={s} past={list.filter((x) => x.id !== id).slice(0, 8)} /><Footer /></main></>);
}
