"use client";
import Link from "next/link";
import { useState, useEffect } from "react";

const LS_DONE = "grammar_done";

function loadDone() {
  if (typeof window === "undefined") return {};
  try { return JSON.parse(localStorage.getItem(LS_DONE) || "{}"); } catch { return {}; }
}

function calcStreak(today) {
  const done = loadDone();
  let streak = 0;
  let d = today;
  while (done[d]) {
    streak++;
    const dt = new Date(d + "T12:00:00Z");
    dt.setUTCDate(dt.getUTCDate() - 1);
    d = dt.toISOString().slice(0, 10);
  }
  return streak;
}

export default function GrammarHome({ today, weekUnits, todayUnit }) {
  const [streak, setStreak] = useState(0);
  useEffect(() => { setStreak(calcStreak(today)); }, [today]);

  return (
    <div className="gr-home">
      {streak > 0 && (
        <div className="panel gr-streak">
          <h3>연속 학습</h3>
          <div className="gr-streak-num">{streak}일 연속</div>
        </div>
      )}

      {todayUnit && (
        <Link href={`/grammar/${today}`} className="panel gr-today-card" style={{ textDecoration: "none", display: "block" }}>
          <div className="label">Today · {today}</div>
          <h2 className="serif" style={{ margin: "8px 0 6px" }}>{todayUnit.Title}</h2>
          <div className="gr-category">{todayUnit.Category}</div>
          {todayUnit.PointKo && <p style={{ margin: "12px 0 0", fontSize: 15, lineHeight: 1.7, color: "var(--ink)" }}>{todayUnit.PointKo.slice(0, 80)}{todayUnit.PointKo.length > 80 ? "…" : ""}</p>}
          <div style={{ marginTop: 16, color: "var(--navy)", fontWeight: 600, fontSize: 15 }}>오늘 공부하기 →</div>
        </Link>
      )}

      <div className="panel">
        <h3>이번 주</h3>
        <div className="gr-week">
          {weekUnits.map(({ date, unit }) => {
            const isToday = date === today;
            return (
              <Link key={date} href={`/grammar/${date}`} className={`gr-week-day${isToday ? " today" : ""}`}>
                <div className="gr-week-date">{date.slice(5)}</div>
                <div className="gr-week-unit">{unit ? unit.Title : "—"}</div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
