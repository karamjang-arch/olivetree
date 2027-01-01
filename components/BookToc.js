"use client";
import { useEffect, useRef, useState } from "react";

// 책 화면의 차례. 넓은 화면에서는 옆에, 좁은 화면에서는 위에 붙어 따라오며 지금 읽는 자리를 표시한다.
// 글자 크기도 여기서 고른다(이 기기에 기억).
const SIZES = [16, 17.5, 19.5, 22, 25];
export default function BookToc({ toc, en }) {
  const [on, setOn] = useState(toc[0]);
  const [i, setI] = useState(1);
  const bar = useRef(null);
  const idOf = (t) => encodeURIComponent(t);
  useEffect(() => {
    try { const r = localStorage.getItem("bookSize"); const v = Number(r); if (r !== null && v >= 0 && v < SIZES.length) setI(v); } catch {}
  }, []);
  useEffect(() => { document.querySelector(".bookbody")?.style.setProperty("--bfs", SIZES[i] + "px"); }, [i]);
  useEffect(() => {
    const fit = () => { const h = document.querySelector(".cx-top, header.top"); document.querySelector(".bookpage")?.style.setProperty("--bk-top", `${h && getComputedStyle(h).position === "sticky" ? h.offsetHeight : 0}px`); };
    fit();
    const heads = toc.map((t) => document.getElementById(idOf(t))).filter(Boolean);
    const spy = () => {
      let cur = heads[0];
      for (const h of heads) if (h.getBoundingClientRect().top < 170) cur = h;
      if (cur) setOn(decodeURIComponent(cur.id));
    };
    spy();
    window.addEventListener("scroll", spy, { passive: true });
    window.addEventListener("resize", fit);
    return () => { window.removeEventListener("scroll", spy); window.removeEventListener("resize", fit); };
  }, [toc]);
  // 좁은 화면의 가로 차례는 지금 읽는 자리가 보이도록 따라 움직인다
  useEffect(() => {
    const el = bar.current?.querySelector("a.on");
    if (el && bar.current) bar.current.scrollTo({ left: el.offsetLeft - 16, behavior: "smooth" });
  }, [on]);
  const size = (n) => { const v = Math.max(0, Math.min(SIZES.length - 1, n)); setI(v); try { localStorage.setItem("bookSize", String(v)); } catch {} };
  const Size = () => (
    <div className="bk-size" role="group" aria-label={en ? "Text size" : "글자 크기"}>
      <button onClick={() => size(i - 1)} disabled={i === 0} aria-label={en ? "Smaller" : "작게"}>{en ? "A" : "가"}<sup>−</sup></button>
      <button onClick={() => size(i + 1)} disabled={i === SIZES.length - 1} aria-label={en ? "Larger" : "크게"} className="big">{en ? "A" : "가"}<sup>+</sup></button>
    </div>
  );
  return (
    <>
      <nav className="btoc" aria-label={en ? "Contents" : "차례"}>
        <div className="label">{en ? "Contents" : "차례"}</div>
        <ol>{toc.map((t) => <li key={t}><a href={`#${idOf(t)}`} className={t === on ? "on" : ""}>{t}</a></li>)}</ol>
        <Size />
      </nav>
      <div className="btoc-m">
        <div className="btoc-m-row" ref={bar}>{toc.map((t) => <a key={t} href={`#${idOf(t)}`} className={t === on ? "on" : ""}>{t}</a>)}</div>
        <Size />
      </div>
    </>
  );
}
