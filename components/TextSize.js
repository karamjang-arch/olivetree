"use client";
import { useEffect, useState } from "react";

// 글자 크기 조절 (어르신 배려). 고른 크기는 이 기기에 기억된다.
const SIZES = [17, 19, 22, 25, 28];
export default function TextSize({ children }) {
  const [i, setI] = useState(1);
  useEffect(() => {
    try { const r = localStorage.getItem("ilSize"); const v = Number(r); if (r !== null && v >= 0 && v < SIZES.length) setI(v); } catch {}
  }, []);
  const go = (n) => { const v = Math.max(0, Math.min(SIZES.length - 1, n)); setI(v); try { localStorage.setItem("ilSize", String(v)); } catch {} };
  return (
    <div className="il" style={{ "--fs": SIZES[i] + "px" }}>
      <div className="il-size" role="group" aria-label="글자 크기">
        <span>글자 크기</span>
        <button onClick={() => go(i - 1)} disabled={i === 0} aria-label="작게">가<sup>−</sup></button>
        <b>{i + 1}</b>
        <button onClick={() => go(i + 1)} disabled={i === SIZES.length - 1} aria-label="크게" className="big">가<sup>+</sup></button>
      </div>
      {children}
    </div>
  );
}
