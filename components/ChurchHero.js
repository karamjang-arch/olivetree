"use client";
import { useRef, useState } from "react";

export default function ChurchHero() {
  const v = useRef(null);
  const [muted, setMuted] = useState(true);
  const toggle = () => { const el = v.current; if (!el) return; el.muted = !el.muted; setMuted(el.muted); if (!el.muted) { el.currentTime = 0; el.play(); } };
  return (
    <section className="chh">
      <div className="chh-v">
        <video ref={v} src="/media/church-intro.mp4" poster="/media/church-intro.jpg" autoPlay muted loop playsInline preload="auto" onClick={toggle} />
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
