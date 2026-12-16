import IntoLife from "../../../components/IntoLife";
import { intoLifeCurrent, intoLifeList } from "../../../lib/content";

export const revalidate = 86400;
export const metadata = { title: "인투 라이프", robots: { index: false, follow: false } };

export default async function Page() {
  const [s, list] = await Promise.all([intoLifeCurrent(), intoLifeList()]);
  return <main className="wrap embed il-wrap"><IntoLife s={s} base="/embed/intolife" embed past={list.filter((x) => x.id !== s?.id).slice(0, 8)} /></main>;
}
