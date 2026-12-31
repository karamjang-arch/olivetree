"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { GROW_STAGES as S } from "../lib/grow";

const STATUS = { apply: "신청 필요", open: "신청 없이 오시면 됩니다", ask: "각 부서 리더십에게 문의해 주세요" };

function Card({ c, n }) {
  return (
    <div className={`gw-card${c.href && !c.plain ? " go" : ""}`}>
      <h4>{n ? <em>{n}</em> : null}{c.t}{c.tag ? <small>{c.tag}</small> : null}</h4>
      {c.k && <b className="gw-k">{c.k}</b>}
      {c.d && <p>{c.d}</p>}
      {c.when && <p className="gw-when">{c.when}</p>}
      {c.href && <Link className={`gw-btn${c.plain ? " line" : ""}`} href={c.href}>{c.cta || "신청하기"}</Link>}
    </div>
  );
}

function Stage({ s, all }) {
  return (
    <div className={`gw-stage${all ? " in-all" : ""}`} id={all ? `gw-${s.id}` : undefined} style={{ "--gc": s.color }}>
      <header className="gw-head">
        <h2>{s.full || s.name}</h2><span>{s.sub}</span>
        {s.verse && <blockquote>{s.verse[0]} <cite>{s.verse[1]}</cite></blockquote>}
        {s.lede && <p>{s.lede}</p>}
        {s.who && <p className="gw-who">{s.who}</p>}
      </header>
      {s.groups.map((g) => (
        <div key={g.label} className={`gw-group${g.poster ? " has-poster" : ""}`}>
          {g.poster && (
            <figure className={`gw-art ${g.art.tone}${g.art.top ? " top" : ""}`}>
              <img src={g.poster} alt="" width="1600" height="900" loading="lazy" />
              <figcaption><small>{g.art.eyebrow}</small><strong>{g.art.title.split("|").map((t) => <span key={t}>{t}</span>)}</strong><em>{g.art.sub}</em></figcaption>
            </figure>
          )}
          <div className="gw-body">
            <div className="gw-lbl"><h3>{g.label}</h3>{g.meta && <span>{g.meta}</span>}{g.status && <b className={`gw-st ${g.status}`}>{STATUS[g.status]}</b>}</div>
            {g.note && <p className="gw-note">{g.note}</p>}
            <div className={`gw-grid n${Math.min(g.cards.length, 3)}`}>{g.cards.map((c, i) => <Card key={c.t} c={c} n={g.numbered ? i + 1 : 0} />)}</div>
            {g.apply && <p className="gw-apply"><Link className="gw-btn" href={g.apply.href}>신청하기</Link><span>{g.apply.hint}</span></p>}
          </div>
        </div>
      ))}
      {s.topics && (
        <div className="gw-group">
          <div className="gw-lbl"><h3>{s.topicsLabel}</h3></div>
          <ol className="gw-topics">{s.topics.map(([t, d], i) => <li key={t} className={s.now?.includes(t) ? "now" : ""}><em>{i + 1}</em><b>{t}</b><span>{d}</span></li>)}</ol>
        </div>
      )}
    </div>
  );
}

export default function GrowStages() {
  // 처음에는 모든 단계를 아래로 쭉 이어서 보여 주고, 탭을 누르면 그 단계만 보여 준다
  const [on, setOn] = useState("all");
  // 주소 끝에 #gospel 처럼 단계 이름을 붙이면 그 단계만 열린다
  useEffect(() => { const h = location.hash.slice(1); if (S.some((s) => s.id === h)) setOn(h); }, []);
  const ref = useRef(null);
  // 탭 줄은 스크롤해도 사이트 머리줄 바로 아래에 붙어 따라온다
  useEffect(() => {
    const fit = () => { const h = document.querySelector(".cx-top, header.top"); if (h && ref.current) ref.current.style.setProperty("--gw-top", `${Math.max(0, Math.round(h.getBoundingClientRect().bottom > 0 && getComputedStyle(h).position === "sticky" ? h.offsetHeight : 0))}px`); };
    fit(); addEventListener("resize", fit); return () => removeEventListener("resize", fit);
  }, []);
  const pick = (id) => {
    setOn(id); history.replaceState(null, "", id === "all" ? location.pathname : `#${id}`);
    // 아래쪽을 보다가 탭을 누르면 그 단계의 처음부터 보이게 한다
    const top = ref.current?.getBoundingClientRect().top ?? 0;
    const head = parseInt(ref.current?.style.getPropertyValue("--gw-top") || "64", 10);
    if (top < head) scrollTo({ top: scrollY + top - head - 8, behavior: "instant" });
  };
  const list = on === "all" ? S : S.filter((x) => x.id === on);
  return (
    <section className="gw" ref={ref}>
      <div className="gw-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={on === "all"} className={`all${on === "all" ? " on" : ""}`} onClick={() => pick("all")}>전체 보기</button>
        {S.map((x) => <button key={x.id} type="button" role="tab" aria-selected={x.id === on} className={x.id === on ? "on" : ""} style={{ "--gc": x.color }} onClick={() => pick(x.id)}><i />{x.name}</button>)}
      </div>
      {list.map((s) => <Stage key={s.id} s={s} all={on === "all"} />)}
    </section>
  );
}
