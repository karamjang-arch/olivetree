"use client";
import Link from "next/link";
import { useMemo, useState } from "react";

const bookOf = (ref) => ref.replace(/\s*\d.*$/, "").trim();
export default function D6Filter({ cards }) {
  const [topic, setTopic] = useState("");
  const [book, setBook] = useState("");
  const [q, setQ] = useState("");
  const topics = useMemo(() => [...new Set(cards.flatMap((c) => c.topics || []))], [cards]);
  const books = useMemo(() => [...new Set(cards.map((c) => bookOf(c.ref)))], [cards]);
  const list = cards.filter((c) => (!topic || (c.topics || []).includes(topic)) && (!book || bookOf(c.ref) === book) && (!q || (c.ref + c.text + (c.sub || "")).includes(q.trim())));
  return (
    <>
      <div className="d6f">
        <div className="d6f-row">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="말씀 검색 (예: 사랑, 요한복음)" />
          <select value={book} onChange={(e) => setBook(e.target.value)}><option value="">성경 전체</option>{books.map((b) => <option key={b}>{b}</option>)}</select>
        </div>
        {topics.length > 0 && (
          <div className="d6f-chips">
            <button className={!topic ? "on" : ""} onClick={() => setTopic("")}>전체 주제</button>
            {topics.map((t) => <button key={t} className={topic === t ? "on" : ""} onClick={() => setTopic(topic === t ? "" : t)}>{t}</button>)}
          </div>
        )}
        <div className="d6f-n">{list.length}개의 말씀</div>
      </div>
      {/* 목록이 수백 개라, 눌렀을 때만 상세를 불러온다(prefetch 끔) */}
      <div className="mcards grid">
        {list.map((c) => (
          <Link key={c.id} href={`/d6/${c.id}`} prefetch={false} className="card mcard">
            <div className="mref">{c.ref}{c.topics?.[0] && <small> · {c.topics[0]}</small>}</div>
            <div className="mtext">{c.text}</div>
            <span className="more">새김D6 자세히 <em>→</em></span>
          </Link>
        ))}
      </div>
    </>
  );
}
