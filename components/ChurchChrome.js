"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { MENU, PAGES, GSITE } from "../lib/church";

const A = ({ m, ...p }) => m.ext ? <a href={m.href} target="_blank" rel="noopener" {...p} /> : <Link href={m.href} {...p} />;

export function ChurchHeader() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => { setOpen(false); }, [path]);
  return (
    <header className={`cx-top church-only${open ? " open" : ""}`}>
      <div className="cx-bar">
        <Link href={PAGES.home} className="cx-logo"><img src="/church/logo.png" alt="퍼듀한인장로교회" /></Link>
        <nav className="cx-nav">
          {MENU.map((m) => (
            <div key={m.t} className="cx-item" style={{ "--mc": m.c }}>
              <A m={m} className="cx-a">{m.t}</A>
              <div className="cx-drop">{m.sub.map((s) => <A key={s.t} m={s}>{s.t}{s.ext && <i>↗</i>}</A>)}</div>
            </div>
          ))}
          <Link href={PAGES.pastor} className="cx-cta">목양</Link>
        </nav>
        <button className="cx-burger" aria-label="메뉴" onClick={() => setOpen(!open)}><span /><span /><span /></button>
      </div>
      <div className="cx-drawer">
        {MENU.map((m) => (
          <div key={m.t} className="cx-grp" style={{ "--mc": m.c }}><b>{m.t}</b><div>{m.sub.map((s) => <A key={s.t} m={s}>{s.t}{s.ext && <i>↗</i>}</A>)}</div></div>
        ))}
        <Link href={PAGES.pastor} className="cx-cta">목양 · 기도제목과 상담·심방</Link>
      </div>
    </header>
  );
}

export function ChurchFooter() {
  return (
    <footer className="cx-foot church-only">
      <div className="cx-foot-in">
        <div>
          <b>퍼듀한인장로교회</b>
          <p>Korean Presbyterian Church of Purdue<br />4505 State Road 26 W, West Lafayette, IN 47906</p>
          <p>담임목사 장가람 · 765-532-1512<br />karam.jang@purduekoreanchurch.org<br />미디어부 purduekcmedia@gmail.com</p>
        </div>
        <div className="cx-foot-links">
          <a href="https://www.youtube.com/channel/UCCjlbKHRQuLi56PUJmiFhpg/featured" target="_blank" rel="noopener">교회 유튜브</a>
          <a href="https://www.instagram.com/purduekoreanchurch/" target="_blank" rel="noopener">교회 인스타그램</a>
          <a href="https://www.youtube.com/channel/UCoI8yu9To2EGRQn16xxbwKA" target="_blank" rel="noopener">작은불꽃 유튜브</a>
          <a href="https://www.instagram.com/littlespark_purdue/" target="_blank" rel="noopener">작은불꽃 인스타그램</a>
          <a href={`${GSITE}/bulletin`} target="_blank" rel="noopener">주보</a>
          <a href={`${GSITE}/advertisement`} target="_blank" rel="noopener">사고팔고</a>
        </div>
      </div>
      <div className="cx-copy">© {new Date().getFullYear()} Korean Presbyterian Church of Purdue</div>
    </footer>
  );
}

// /church 아래 화면에 들어오면 교회 모드로 전환(임시 주소에서 미리 볼 때)
export function ChurchMark() {
  useEffect(() => { document.documentElement.classList.add("church"); try { sessionStorage.setItem("ch", "1"); } catch {} }, []);
  return null;
}
