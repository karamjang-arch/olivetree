"use client";
import Link from "next/link";
import { useState } from "react";

export default function GrammarCalendar({ unitsByDate, today, selected }) {
  const base = (selected || today).split("-").map(Number);
  const [ym, setYm] = useState({ y: base[0], m: base[1] });

  const first = new Date(Date.UTC(ym.y, ym.m - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(ym.y, ym.m, 0)).getUTCDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const key = (d) => `${ym.y}-${String(ym.m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const move = (n) => {
    const t = new Date(Date.UTC(ym.y, ym.m - 1 + n, 1));
    setYm({ y: t.getUTCFullYear(), m: t.getUTCMonth() + 1 });
  };

  return (
    <div className="cal">
      <div className="cal-head">
        <button onClick={() => move(-1)} aria-label="이전 달">‹</button>
        <strong className="serif">{ym.y}년 {ym.m}월</strong>
        <button onClick={() => move(1)} aria-label="다음 달">›</button>
      </div>
      <div className="cal-grid">
        {["일", "월", "화", "수", "목", "금", "토"].map((w) => <div key={w} className="dow">{w}</div>)}
        {cells.map((d, i) => {
          if (!d) return <div key={i} />;
          const k = key(d);
          const unit = unitsByDate?.[k];
          const cls = `day${k === today ? " today" : ""}${k === selected ? " sel" : ""}`;
          const inner = (
            <>
              <span>{d}</span>
              {unit && <i><b className="dot" style={{ background: "#557565" }} /></i>}
            </>
          );
          return unit
            ? <Link key={i} href={`/grammar/${k}`} className={cls} title={unit.Title}>{inner}</Link>
            : <div key={i} className={`${cls} off`}>{inner}</div>;
        })}
      </div>
    </div>
  );
}
