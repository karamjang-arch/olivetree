"use client";
import { useRef, useState } from "react";

// 교회 소개 영상: 소리 없이 자동 반복, 누르면 소리 켜기
export default function IntroVideo() {
  const v = useRef(null);
  const [muted, setMuted] = useState(true);
  const toggle = () => {
    const el = v.current; if (!el) return;
    el.muted = !el.muted; setMuted(el.muted);
    if (!el.muted) { el.currentTime = 0; el.play(); }
  };
  return (
    <div className="iv">
      <video ref={v} src="/media/church-intro.mp4" poster="/media/church-intro.jpg" autoPlay muted loop playsInline preload="auto" onClick={toggle} />
      <button onClick={toggle} className="iv-btn" aria-label={muted ? "소리 켜기" : "소리 끄기"}>
        {muted ? "소리 켜기" : "소리 끄기"}
      </button>
    </div>
  );
}
