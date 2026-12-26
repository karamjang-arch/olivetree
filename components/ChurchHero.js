"use client";
import { useEffect, useRef, useState } from "react";
import { heroOn } from "../lib/church";

export default function ChurchHero({ today }) {
  const v = useRef(null);
  const [muted, setMuted] = useState(true);
  const [day, setDay] = useState(today);
  // 보관된 화면이 어제 것이어도 날짜가 바뀌면 맞는 영상을 고른다(웨스트라파예트 날짜 기준)
  useEffect(() => { setDay(new Intl.DateTimeFormat("en-CA", { timeZone: "America/Indianapolis" }).format(new Date())); }, []);
  const hero = heroOn(day);
  const toggle = () => { const el = v.current; if (!el) return; el.muted = !el.muted; setMuted(el.muted); if (!el.muted) { el.currentTime = 0; el.play(); } };
  return (
    <section className="chh">
      <div className={`chh-v${hero.full ? " full" : ""}`}>
        <video key={hero.src} ref={v} src={hero.src} poster={hero.poster} autoPlay muted loop playsInline preload="auto" onClick={toggle} />
        <button onClick={toggle}>{muted ? "소리 켜기" : "소리 끄기"}</button>
      </div>
      <div className="chh-t">
        <h1>예수님의 말씀이<br /><em>우리의 삶을 빚는 공동체</em></h1>
        <p>하나님의 큰일을 믿음 소망 사랑으로 펼치는 퍼듀 공동체에 오신 여러분을 환영합니다.</p>
        <div className="chh-tag"><i />예배 · 양육 · 선교 <em>Worship · Discipleship · Mission</em></div>
      </div>
    </section>
  );
}
