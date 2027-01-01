"use client";
import Link from "next/link";
import { useMemo, useState } from "react";

export const TYPES = [
  { k: "schedule", t: "교회 일정", c: "#c95b7a" },
  { k: "event", t: "행사", c: "#e0704f" },
  { k: "sermon", t: "주일·특별설교", c: "#8a5bb5" },
  { k: "dawn", t: "새벽설교", c: "#6f8db0" },
  { k: "honey", t: "꿀성경", c: "#b8935a" },
];
const COLOR = Object.fromEntries(TYPES.map((x) => [x.k, x.c]));
const NAME = Object.fromEntries(TYPES.map((x) => [x.k, x.t]));
const DOW = ["일", "월", "화", "수", "목", "금", "토"];
const key = (y, m, d) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const add = (k, n) => { const d = new Date(k + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

function byDay(items, on) {
  const m = {};
  for (const it of items) {
    if (!on[it.type]) continue;
    let d = it.date; const end = it.end && it.end >= it.date ? it.end : it.date; let guard = 0;
    while (d <= end && guard++ < 40) { (m[d] ||= []).push(it); d = add(d, 1); }
  }
  for (const k in m) m[k].sort((a, b) => TYPES.findIndex((t) => t.k === a.type) - TYPES.findIndex((t) => t.k === b.type));
  return m;
}
const Item = ({ it }) => {
  const body = (<><i style={{ background: COLOR[it.type] }} /><small>{it.label || NAME[it.type]}</small><b>{it.title}</b></>);
  return it.href ? <Link href={it.href} className="cc-it">{body}<em>→</em></Link> : <div className="cc-it">{body}</div>;
};

export default function ChurchCalendar({ items, today }) {
  const [y0, m0] = today.split("-").map(Number);
  const [ym, setYm] = useState({ y: y0, m: m0 });
  const [sel, setSel] = useState(today);
  const [on, setOn] = useState({ schedule: true, event: true, sermon: true, dawn: true, honey: true });
  const map = useMemo(() => byDay(items, on), [items, on]);
  const first = new Date(Date.UTC(ym.y, ym.m - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(ym.y, ym.m, 0)).getUTCDate();
  const move = (n) => { const t = new Date(Date.UTC(ym.y, ym.m - 1 + n, 1)); setYm({ y: t.getUTCFullYear(), m: t.getUTCMonth() + 1 }); };
  const list = map[sel] || [];
  return (
    <div className="cc">
      <div className="cc-chips">
        {TYPES.map((x) => (
          <button key={x.k} className={on[x.k] ? "on" : ""} style={{ "--c": x.c }} onClick={() => setOn({ ...on, [x.k]: !on[x.k] })}><i />{x.t}</button>
        ))}
      </div>
      <div className="cc-body">
        <div className="cc-cal">
          <div className="cc-head">
            <button onClick={() => move(-1)} aria-label="이전 달">‹</button>
            <strong>{ym.y}년 {ym.m}월</strong>
            <button onClick={() => move(1)} aria-label="다음 달">›</button>
          </div>
          <div className="cc-grid">
            {DOW.map((w) => <div key={w} className="cc-dow">{w}</div>)}
            {Array(first).fill(0).map((_, i) => <div key={"e" + i} />)}
            {Array.from({ length: days }, (_, i) => {
              const k = key(ym.y, ym.m, i + 1); const ev = map[k] || [];
              return (
                <button key={k} className={`cc-day${k === today ? " today" : ""}${k === sel ? " sel" : ""}`} onClick={() => setSel(k)}>
                  <span>{i + 1}</span>
                  <em className="cc-t">{ev.filter((e) => e.type === "schedule" || e.type === "event").slice(0, 2).map((e, j) => <u key={j} style={{ background: COLOR[e.type] }}>{e.title}</u>)}</em>
                  <i>{[...new Set(ev.map((e) => e.type))].map((t) => <b key={t} style={{ background: COLOR[t] }} />)}</i>
                </button>
              );
            })}
          </div>
        </div>
        <div className="cc-list">
          <h3>{Number(sel.slice(5, 7))}월 {Number(sel.slice(8))}일 ({DOW[new Date(sel + "T12:00:00Z").getUTCDay()]})</h3>
          {list.length ? list.map((it, i) => <Item key={i} it={it} />) : <p>등록된 일정이 없습니다.</p>}
        </div>
      </div>
    </div>
  );
}

// 첫 화면: 이번 주 7일 띠
export function WeekStrip({ items, today }) {
  const on = { schedule: true, event: true, sermon: true, dawn: true, honey: false };
  const map = byDay(items, on);
  const dow = new Date(today + "T12:00:00Z").getUTCDay();
  const start = add(today, -dow);
  const week = Array.from({ length: 7 }, (_, i) => add(start, i));
  return (
    <div className="ws">
      {week.map((d) => {
        const ev = map[d] || [];
        return (
          <div key={d} className={`ws-d${d === today ? " today" : ""}${d < today ? " past" : ""}`}>
            <div className="ws-h"><small>{DOW[new Date(d + "T12:00:00Z").getUTCDay()]}</small><b>{Number(d.slice(8))}</b></div>
            <div className="ws-l">
              {ev.slice(0, 3).map((it, i) => (
                it.href ? <Link key={i} href={it.href} style={{ "--c": COLOR[it.type] }}>{it.type === "dawn" ? "새벽" : it.type === "sermon" ? it.label : it.title}</Link>
                        : <span key={i} style={{ "--c": COLOR[it.type] }}>{it.title}</span>
              ))}
              {ev.length > 3 && <em>+{ev.length - 3}</em>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
