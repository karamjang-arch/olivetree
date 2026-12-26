"use client";
import { useEffect, useRef, useState } from "react";
import { themeOn } from "../lib/church";

// 교회 첫 화면: 표어(모션) → 소개 → 소개 영상(무음 자동 반복, 누르면 소리)
export default function IntroVideo({ part = "all", today }) {
  const v = useRef(null);
  const [muted, setMuted] = useState(true);
  const [day, setDay] = useState(today);
  // 보관된 화면이 어제 것이어도 오늘 날짜(웨스트라파예트)에 맞는 표어를 보여 준다
  useEffect(() => { setDay(new Intl.DateTimeFormat("en-CA", { timeZone: "America/Indianapolis" }).format(new Date())); }, []);
  const th = themeOn(day);
  const toggle = () => {
    const el = v.current; if (!el) return;
    el.muted = !el.muted; setMuted(el.muted);
    if (!el.muted) { el.currentTime = 0; el.play(); }
  };
  return (
    <main className={`hx part-${part}`}>
      {part !== "video" && <section className={`hx-hero ${th.cls}`}>
        {th.img ? <img className="hx-img" src={th.img} alt="" loading="lazy" /> : <>
        <svg className="hx-rings" viewBox="0 0 400 400" aria-hidden="true">
          {[60, 110, 160, 200].map((r) => <circle key={r} cx="200" cy="200" r={r} />)}
          <circle className="dot" cx="200" cy="40" r="3" /><circle className="dot" cx="40" cy="200" r="3" /><circle className="dot" cx="320" cy="320" r="3" />
        </svg>
        <div className="hx-glow" aria-hidden="true" />
        </>}
        <div className="hx-txt" key={th.title}>
          <div className="hx-kick">{th.kick}</div>
          <h1>{th.title}</h1>
          <p>{th.lines[0]}{" "}<br />{th.lines[1]}</p>
          <div className="hx-ref">{th.ref}</div>
        </div>
        {!th.img && <>
        <svg className="hx-wave a" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 C200 20 400 20 600 55 C800 90 1000 90 1200 50 L1200 120 L0 120Z" /></svg>
        <svg className="hx-wave b" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70 C250 40 450 95 700 70 C900 50 1050 40 1200 65 L1200 120 L0 120Z" /></svg>
        </>}
      </section>}

      {part === "all" && <section className="hx-intro">
        <h2>예수님의 말씀이<br /><em>우리의 삶을 빚는 공동체</em></h2>
        <p>하나님의 큰일을 믿음 소망 사랑으로 펼치는<br />퍼듀 공동체에 오신 여러분을 환영합니다.</p>
        <div className="hx-tag"><i />예배 · 양육 · 선교 <em>Worship · Discipleship · Mission</em></div>
      </section>}

      {part !== "rooted" && <section className="hx-video">
        <video ref={v} src="/media/church-intro.mp4" poster="/media/church-intro.jpg" autoPlay muted loop playsInline preload="auto" onClick={toggle} />
        {part === "video" && (
          <div className="hx-over">
            <h2>예수님의 말씀이<br /><em>우리의 삶을 빚는 공동체</em></h2>
            <p>하나님의 큰일을 믿음 소망 사랑으로 펼치는 퍼듀 공동체에 오신 여러분을 환영합니다.</p>
            <div className="hx-tag"><i />예배 · 양육 · 선교 <em>Worship · Discipleship · Mission</em></div>
          </div>
        )}
        <button onClick={toggle} className="iv-btn">{muted ? "소리 켜기" : "소리 끄기"}</button>
      </section>}
    </main>
  );
}
