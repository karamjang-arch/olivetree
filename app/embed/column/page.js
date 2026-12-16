import { PostCard } from "../../../components/BlogBrowser";
import { churchColumns } from "../../../lib/content";

export const revalidate = 86400;
export const metadata = { title: "칼럼", robots: { index: false, follow: false } };

export default async function Column({ searchParams }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp?.page) || 1), PER = 9;
  const all = await churchColumns();
  const list = all.slice((page - 1) * PER, page * PER);
  const last = Math.ceil(all.length / PER);
  return (
    <main className="wrap embed">
      <div className="ch-colhead"><small>COLUMN</small><h1>목사 칼럼</h1><p>말씀과 삶, 질문과 배움을 나눕니다.</p></div>
      <div className="pgrid">{list.map((x) => <PostCard key={x.id} x={x} href={`/embed/column/${x.id}`} />)}</div>
      {last > 1 && (
        <nav className="ch-pager">
          {page > 1 && <a href={`?page=${page - 1}`}>← 이전</a>}
          <span>{page} / {last}</span>
          {page < last && <a href={`?page=${page + 1}`}>다음 →</a>}
        </nav>
      )}
    </main>
  );
}
