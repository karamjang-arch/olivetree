"use client";
import { useEffect, useState } from "react";
import { REVIEW } from "../lib/church";

// 첫 화면 회고 영상 카드. 저절로 틀지 않고 썸네일을 누르면 재생한다.
export default function ReviewVideo({ today }) {
  const [day, setDay] = useState(today);
  const [on, setOn] = useState(false);
  useEffect(() => { setDay(new Intl.DateTimeFormat("en-CA", { timeZone: "America/Indianapolis" }).format(new Date())); }, []);
  if (!REVIEW || day > REVIEW.until) return null;
  const play = () => {
    const hero = document.querySelector(".chh video");
    if (hero) hero.pause(); // 위쪽 표어 영상과 소리가 겹치지 않게
    setOn(true);
  };
  return (
    <section className="cx-sec cx-pn rv">
      <div className="rv-v">
        {on
          ? <iframe src={`https://www.youtube.com/embed/${REVIEW.yt}?autoplay=1&playsinline=1&rel=0`} title={REVIEW.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
          : <button type="button" onClick={play} aria-label={`${REVIEW.title} 영상 재생`}><img src={REVIEW.img} alt="" loading="lazy" /><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.2v13.6L19 12z" fill="currentColor" /></svg></i></button>}
      </div>
      <div className="rv-t">
        <small>{REVIEW.kick}</small>
        <h2>{REVIEW.title}</h2>
        <p>{REVIEW.text}</p>
        {!on && <button type="button" className="album-btn" onClick={play}>영상 보기<i aria-hidden="true">→</i></button>}
      </div>
    </section>
  );
}
