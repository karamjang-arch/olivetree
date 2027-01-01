"use client";
import { useEffect, useMemo, useRef, useState } from "react";

const T = {
  ko: { kicker: "오늘의 가정예배 · 주님과 동행하는 2027", h: "올리브 테이블", lede: "하루 한 번, 온 가족이 식탁에 둘러앉아 함께 읽고 나누고 기도합니다.", today: "오늘", word: "오늘의 말씀", share: "함께 나눌 질문", pray: "함께 드리는 기도", read: "매일성경 본문", q: ["보기", "생각하기", "기대하기"], prev: "어제", next: "다음 날", toToday: "오늘로 돌아가기", week: "이번 주", none: "이 날의 가정예배는 아직 올라오지 않았습니다.", soon: "곧 첫 가정예배가 올라옵니다.", size: "글자 크기", noText: "성경을 펴서 함께 읽어 주세요.", ver: "개역개정", pw: "지난주", nw: "다음 주" },
  en: { kicker: "TODAY’S FAMILY WORSHIP · WALK IN HIM 2027", h: "Olive Table", lede: "Once a day, gather around the table to read, share, and pray together.", today: "Today", word: "Today’s Scripture", share: "Questions to Share", pray: "Prayer Together", read: "Daily reading", q: ["Look", "Think", "Look forward"], prev: "Previous", next: "Next day", toToday: "Back to today", week: "This week", none: "There is no family worship for this day yet.", soon: "The first family worship is coming soon.", size: "Text size", noText: "Please open your Bible and read together.", ver: "NKJV", pw: "Last week", nw: "Next week" },
};
const DOW = { ko: ["일", "월", "화", "수", "목", "금", "토"], en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] };
const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const SIZES = [17, 19, 21.5, 24, 27];
const at = (d) => new Date(d + "T12:00:00Z");
const add = (d, n) => { const x = at(d); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const sunday = (d) => add(d, -at(d).getUTCDay());
const long = (d, l) => { const x = at(d), m = x.getUTCMonth(), n = x.getUTCDate(), w = x.getUTCDay(); return l === "en" ? `${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][w]}, ${MON[m]} ${n}` : `${m + 1}월 ${n}일 ${DOW.ko[w]}요일`; };
const here = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Indiana/Indianapolis" }).format(new Date());

const ICON = [
  <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" /></>,
  <><path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z" /></>,
  <><path d="M3 18h18M6.5 18a5.5 5.5 0 0 1 11 0M12 5v3M4.6 9.6l2 1.8M19.4 9.6l-2 1.8" /></>,
];

// 올리브 테이블: 등불 아래 펼친 성경과 올리브 가지
function Lamp() {
  return (
    <svg className="fw-art" viewBox="0 0 320 240" aria-hidden="true">
      <defs>
        <radialGradient id="fwg" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#ffe3a6" stopOpacity=".95" /><stop offset=".45" stopColor="#f7c878" stopOpacity=".35" /><stop offset="1" stopColor="#f7c878" stopOpacity="0" /></radialGradient>
      </defs>
      <circle className="fw-glow" cx="176" cy="104" r="104" fill="url(#fwg)" />
      <path d="M176 0v58" stroke="#e9d9b6" strokeWidth="2.5" />
      <path d="M136 92c2-22 18-36 40-36s38 14 40 36z" fill="#e5b866" /><path d="M136 92h80" stroke="#fff1cf" strokeWidth="5" strokeLinecap="round" />
      <path d="M40 196h272" stroke="#c99a63" strokeWidth="9" strokeLinecap="round" />
      <path d="M70 200v40M282 200v40" stroke="#a97a49" strokeWidth="8" />
      <path d="M176 186c-16-12-38-14-58-9v-32c20-5 42-3 58 9 16-12 38-14 58-9v32c-20-5-42-3-58 9z" fill="#fffaf0" /><path d="M176 154v32M132 156c11-1 22 1 32 6M132 167c11-1 22 1 32 6M188 162c10-5 21-7 32-6M188 173c10-5 21-7 32-6" stroke="#d9c49a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M252 190v-20h24v20zM276 174c9 0 9 12 0 12" fill="#8fb29b" stroke="#8fb29b" strokeWidth="3" /><path d="M70 191c-5-10-3-20 3-25v-8h12v8c6 5 8 15 3 25z" fill="#e7dcc4" />
      <path d="M79 158C78 138 70 120 54 106M79 158c2-20 10-34 24-44" stroke="#8fa86a" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <g fill="#a9c07e"><path d="M54 106c-12 0-17-7-18-15 11 0 18 6 18 15z" /><path d="M61 114c1-12 8-17 16-18 0 11-6 18-16 18z" /><path d="M68 125c-12 3-19-2-23-9 11-3 19 0 23 9z" /><path d="M75 139c-11 4-19 0-23-7 10-4 19-1 23 7z" /><path d="M103 114c1-12 8-16 16-17 0 11-6 17-16 17z" /><path d="M94 123c-5-10-1-18 6-23 5 9 3 18-6 23z" /><path d="M87 136c9-7 18-5 24 1-8 7-18 7-24-1z" /></g>
      <g fill="#5f7540"><ellipse cx="66" cy="134" rx="4.6" ry="6.2" /><ellipse cx="97" cy="131" rx="4.6" ry="6.2" /><ellipse cx="58" cy="121" rx="4.2" ry="5.6" /></g>
      <path className="fw-st" d="M259 160c-4-6 4-8 0-14M269 160c-4-6 4-8 0-14" stroke="#e9d9b6" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export default function FamilyWorship({ days, today: built }) {
  const [today, setToday] = useState(built);
  const start = (d) => (days[0] && d < days[0].date ? days[0].date : d); // 첫 자료가 시작되기 전이면 첫날을 연다
  const [date, setDate] = useState(start(built));
  const [lang, setLang] = useState("ko");
  const [size, setSize] = useState(1);
  const body = useRef(null);
  const map = useMemo(() => Object.fromEntries(days.map((d) => [d.date, d])), [days]);
  const t = T[lang];
  // 이번 주 토요일까지는 미리 볼 수 있게 한다
  const last = add(sunday(today), 6);
  const first = days[0]?.date || today;
  const ok = (d) => d >= first && d <= last;

  useEffect(() => {
    const now = here();
    setToday(now);
    const read = () => { const h = location.hash.slice(1); setDate(/^\d{4}-\d{2}-\d{2}$/.test(h) && map[h] ? h : start(now)); };
    read();
    try {
      const l = new URLSearchParams(location.search).get("lang") || localStorage.getItem("fwLang");
      if (l === "en" || l === "ko") setLang(l);
      const s = localStorage.getItem("fwSize"); if (s !== null && SIZES[Number(s)]) setSize(Number(s));
    } catch {}
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [map]);

  const go = (d, scroll) => {
    setDate(d);
    history.replaceState(null, "", d === today ? location.pathname + location.search : `#${d}`);
    if (scroll) body.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const say = (l) => { setLang(l); try { localStorage.setItem("fwLang", l); } catch {} };
  const grow = (n) => { const v = Math.max(0, Math.min(SIZES.length - 1, n)); setSize(v); try { localStorage.setItem("fwSize", String(v)); } catch {} };
  const pick = (x) => x?.[lang] || x?.ko || "";

  const d = map[date];
  const wk = sunday(date);
  const week = Array.from({ length: 7 }, (_, i) => add(wk, i));
  const paras = (s) => s.split(/\n+/).filter(Boolean);

  return (
    <div className="fw" lang={lang} style={{ "--fw": SIZES[size] + "px" }}>
      <header className="fw-hero">
        <div className="fw-ht"><small>{t.kicker}</small><h1>{t.h}{lang === "ko" && <span lang="en">Olive Table</span>}</h1><p>{t.lede}</p></div>
        <Lamp />
      </header>

      <div className="fw-tools">
        <div className="langsw" role="group" aria-label="언어 Language">
          <button onClick={() => say("ko")} className={lang === "ko" ? "on" : ""} aria-pressed={lang === "ko"}>우리말</button>
          <button onClick={() => say("en")} className={lang === "en" ? "on" : ""} aria-pressed={lang === "en"} lang="en">English</button>
        </div>
        <div className="bk-size" role="group" aria-label={t.size}>
          <button onClick={() => grow(size - 1)} disabled={size === 0} aria-label={`${t.size} −`}>{lang === "en" ? "A" : "가"}<sup>−</sup></button>
          <button className="big" onClick={() => grow(size + 1)} disabled={size === SIZES.length - 1} aria-label={`${t.size} +`}>{lang === "en" ? "A" : "가"}<sup>+</sup></button>
        </div>
      </div>

      <nav className="fw-week" aria-label={t.week}>
        <button className="ar" onClick={() => go(ok(add(date, -7)) ? add(date, -7) : first)} disabled={wk <= first} aria-label={t.pw}>‹</button>
        <ol>{week.map((x) => (
          <li key={x}><button onClick={() => go(x)} disabled={!map[x] || !ok(x)} className={`${x === date ? "on" : ""}${x === today ? " today" : ""}`} aria-current={x === date ? "date" : undefined} aria-label={long(x, lang)}>
            <small>{DOW[lang][at(x).getUTCDay()]}</small><b>{Number(x.slice(8))}</b><i>{x === today ? t.today : ""}</i>
          </button></li>
        ))}</ol>
        <button className="ar" onClick={() => go(add(date, 7) <= last ? add(date, 7) : today)} disabled={add(wk, 7) > last} aria-label={t.nw}>›</button>
      </nav>

      <article className="fw-day" ref={body} key={date}>
        <div className="fw-date">{long(date, lang)}{date === today && <em>{t.today}</em>}</div>
        {!d ? <p className="fw-none">{date < first ? t.soon : t.none}</p> : (
          <>
            <h2 className="fw-title">{pick(d.title)}</h2>
            {pick(d.reading) && <p className="fw-read">{t.read} <b>{pick(d.reading)}</b></p>}

            <section className="fw-word">
              <h3><span>1</span>{t.word}</h3>
              {lang === "ko" && d.verses.length > 0
                ? <p className="fw-vs">{d.verses.map((v) => <span key={v.n}><sup>{v.n}</sup>{v.t} </span>)}</p>
                : d.text[lang] ? paras(d.text[lang]).map((p, i) => <p key={i} className="fw-vs">{p}</p>)
                : <p className="fw-open">{t.noText}</p>}
              <cite>{pick(d.ref)}{(lang === "ko" ? d.verses.length > 0 || d.text.ko : d.text.en) ? <i>{t.ver}</i> : null}</cite>
            </section>

            <section className="fw-share">
              <h3><span>2</span>{t.share}</h3>
              <ol>{d.questions.map((q, i) => (
                <li key={i}><svg viewBox="0 0 24 24" aria-hidden="true">{ICON[i % 3]}</svg><div><b>{t.q[i] || ""}</b><p>{pick(q)}</p></div></li>
              ))}</ol>
            </section>

            <section className="fw-pray">
              <h3><span>3</span>{t.pray}</h3>
              {paras(pick(d.prayer)).map((p, i) => <p key={i}>{p}</p>)}
              {pick(d.source) && <cite>{pick(d.source)}</cite>}
            </section>
            {lang === "en" && d.text.en && <p className="fw-copy">Scripture taken from the New King James Version®. Copyright © 1982 by Thomas Nelson. Used by permission. All rights reserved.</p>}
          </>
        )}
      </article>

      <div className="fw-nav">
        <button onClick={() => go(add(date, -1), true)} disabled={!map[add(date, -1)]}>← {long(add(date, -1), lang)}</button>
        {date !== today && map[today] && <button className="t" onClick={() => go(today, true)}>{t.toToday}</button>}
        <button onClick={() => go(add(date, 1), true)} disabled={!map[add(date, 1)] || !ok(add(date, 1))}>{long(add(date, 1), lang)} →</button>
      </div>
    </div>
  );
}
