import Header from "../../components/Header";
import Footer from "../../components/Footer";
import IntoLife from "../../components/IntoLife";
import { intoLifeCurrent, intoLifeList } from "../../lib/content";

export const revalidate = 86400;
export const metadata = { title: "인투 라이프 · Olive Tree" };

export default async function Page() {
  const [s, list] = await Promise.all([intoLifeCurrent(), intoLifeList()]);
  return (<><Header /><main className="wrap il-wrap"><IntoLife s={s} past={list.filter((x) => x.id !== s?.id).slice(0, 8)} /><Footer /></main></>);
}
