"use client";
import { useMemo, useState } from "react";
import EventCard from "./EventCard";

export default function EventArchive({ list, today }) {
  const [q, setQ] = useState(""), [cat, setCat] = useState(""), [year, setYear] = useState("");
  const cats = useMemo(() => [...new Set(list.flatMap((e) => e.cats))], [list]);
  const years = useMemo(() => [...new Set(list.map((e) => e.start.slice(0, 4)))], [list]);
  const [n, setN] = useState(9);
  const f = list.filter((e) => (!q || e.title.includes(q.trim())) && (!cat || e.cats.includes(cat)) && (!year || e.start.startsWith(year)));
  return (
    <section className="ev-arch">
      <h2 className="ev-sub">지난 행사 찾아보기</h2>
      <div className="d6f-row">
        <input value={q} onChange={(e) => { setQ(e.target.value); setN(9); }} placeholder="행사 이름 검색 (예: 생일한상, 바자회)" />
        <select value={year} onChange={(e) => { setYear(e.target.value); setN(9); }}><option value="">전체 연도</option>{years.map((y) => <option key={y} value={y}>{y}년</option>)}</select>
      </div>
      <div className="d6f-chips">
        <button className={!cat ? "on" : ""} onClick={() => setCat("")}>전체 부서</button>
        {cats.map((c) => <button key={c} className={cat === c ? "on" : ""} onClick={() => { setCat(cat === c ? "" : c); setN(9); }}>{c}</button>)}
      </div>
      <div className="d6f-n">{f.length}개의 행사</div>
      <div className="ev-grid">{f.slice(0, n).map((e) => <EventCard key={e.id} e={e} today={today} />)}</div>
      {f.length > n && <button className="ev-more" onClick={() => setN(n + 9)}>더 보기</button>}
    </section>
  );
}
