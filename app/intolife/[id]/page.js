import { notFound } from "next/navigation";
import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import IntoLife from "../../../components/IntoLife";
import { getSermon, intoLifeList } from "../../../lib/content";

export const revalidate = 86400;

export default async function Page({ params }) {
  const { id } = await params;
  const list = await intoLifeList();
  if (!list.some((x) => x.id === id)) notFound();
  const s = await getSermon(id);
  return (<><Header /><main className="wrap il-wrap"><IntoLife s={s} past={list.filter((x) => x.id !== id).slice(0, 8)} /><Footer /></main></>);
}
