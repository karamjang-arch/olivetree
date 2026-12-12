import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import Blocks from "../../../components/Blocks";
import { when } from "../../../components/EventCard";
import { eventGet } from "../../../lib/content";

export const revalidate = 300;
export const metadata = { robots: { index: false, follow: false } };

export default async function Ev({ params }) {
  const { id } = await params;
  const e = await eventGet(id);
  if (!e) notFound();
  return (
    <>
      <Header />
      <main className="wrap narrow ev-detail">
        <Link href="/events" className="back">← 행사 갤러리</Link>
        <div className="label">{when(e)}{e.cats.length ? ` · ${e.cats.join(" · ")}` : ""}</div>
        <h1 className="serif page-title">{e.title}</h1>
        {e.cover && !(e.blocks || []).some((b) => b.type === "image") && <figure className="ev-hero"><img src={`/api/cover/${e.id}`} alt="" /></figure>}
        <article className="post md"><Blocks blocks={e.blocks} /></article>
      </main>
      <Footer />
    </>
  );
}
