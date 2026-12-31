"use client";
import { useState } from "react";
import { SERVE_DEPTS, SERVE_BAPTISM, SERVE_INSTR, SERVE_PICKS, SERVE_OTHER } from "../lib/serve";

// 사역 신청 폼. ministry="general" 은 여러 사역을 한 번에 고르는 공통 폼, "bliss" 는 블리스 앙상블(세례교인·악기).
// 접수 내용은 공개 화면에 나오지 않는다.
export default function ServeForm({ ministry, name }) {
  const general = ministry === "general";
  const [f, setF] = useState({ name: "", phone: "", dept: "", baptism: general ? "" : false, picks: [], other: "", kind: "", instrument: "", memo: "", website: "" });
  const [st, setSt] = useState("");
  const set = (k, v) => setF({ ...f, [k]: v });
  const toggle = (v) => set("picks", f.picks.includes(v) ? f.picks.filter((x) => x !== v) : [...f.picks, v]);
  const send = async (e) => {
    e.preventDefault();
    if (general) {
      if (!f.picks.length) { setSt("섬기실 사역을 하나 이상 골라 주세요."); return; }
      if (f.picks.includes(SERVE_OTHER) && !f.other.trim()) { setSt("기타 희망 사역을 적어 주세요."); return; }
      if (!f.dept || !f.baptism) { setSt("소속부서와 세례 여부를 골라 주세요."); return; }
    } else {
      if (!f.dept || !f.kind) { setSt("소속부서와 악기 분류를 골라 주세요."); return; }
      if (!f.baptism) { setSt("세례교인만 신청하실 수 있습니다. 세례 확인에 체크해 주세요."); return; }
    }
    setSt("sending");
    const body = general ? { ...f, ministry } : { ...f, baptism: "세례 받음", ministry };
    const r = await fetch("/api/serve", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    setSt(r?.ok ? "done" : j.error || "보내지 못했습니다.");
  };
  if (st === "done") return <div className="pf-done rg"><b>신청이 접수되었습니다.</b><p>{general ? "섬김의 자리에 함께해 주셔서 감사합니다." : `「${name}」 사역에 함께해 주셔서 감사합니다.`} 담당자가 곧 연락을 드리겠습니다.</p></div>;
  const Pick = ({ k, t, opts }) => (
    <fieldset className={`n${opts.length}`}><legend>{t} <small>(필수)</small></legend>
      {opts.map((v) => <label key={v} className={`pf-opt${f[k] === v ? " on" : ""}`}><input type="radio" name={`${ministry}-${k}`} checked={f[k] === v} onChange={() => set(k, v)} /><b>{v}</b></label>)}
    </fieldset>
  );
  return (
    <form className="pf rg" onSubmit={send}>
      {general && (
        <fieldset className="n3"><legend>섬기실 사역 <small>(필수) 여러 개를 고르셔도 됩니다</small></legend>
          {SERVE_PICKS.map((v) => <label key={v} className={`pf-opt${f.picks.includes(v) ? " on" : ""}`}><input type="checkbox" checked={f.picks.includes(v)} onChange={() => toggle(v)} /><b>{v === SERVE_OTHER ? "기타 희망 사역" : v}</b></label>)}
        </fieldset>
      )}
      {general && f.picks.includes(SERVE_OTHER) && <label>기타 희망 사역 <small>(필수) 섬기고 싶은 사역을 적어 주세요</small><input value={f.other} onChange={(e) => set("other", e.target.value)} required maxLength={200} autoFocus /></label>}
      <div className="rg-two">
        <label>이름 <small>(필수)</small><input value={f.name} onChange={(e) => set("name", e.target.value)} required maxLength={60} autoComplete="name" /></label>
        <label>연락처 <small>(필수) 전화번호 또는 카톡 연결 번호</small><input value={f.phone} onChange={(e) => set("phone", e.target.value)} inputMode="tel" required maxLength={40} autoComplete="tel" /></label>
      </div>
      {Pick({ k: "dept", t: "소속부서", opts: SERVE_DEPTS })}
      {general ? Pick({ k: "baptism", t: "세례 여부", opts: SERVE_BAPTISM }) : (
        <div className="sv-bap"><b>세례 <small>(필수) 세례교인만 신청하실 수 있습니다</small></b>
          <label className="pf-chk"><input type="checkbox" checked={f.baptism} onChange={(e) => set("baptism", e.target.checked)} />세례를 받았습니다</label>
        </div>
      )}
      {!general && Pick({ k: "kind", t: "클래식 악기", opts: SERVE_INSTR })}
      {!general && <label>악기명 <small>(필수) 예: 플루트, 바이올린, 첼로</small><input value={f.instrument} onChange={(e) => set("instrument", e.target.value)} required maxLength={60} /></label>}
      {general && <label>남기실 말씀 <small>섬기고 싶은 부서나 가능한 시간 등</small><textarea rows={3} value={f.memo} onChange={(e) => set("memo", e.target.value)} maxLength={1000} /></label>}
      <input className="pf-hp" tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set("website", e.target.value)} aria-hidden="true" />
      <button type="submit" disabled={st === "sending"}>{st === "sending" ? "보내는 중…" : "신청하기"}</button>
      {st && st !== "sending" && <p className="pf-err">{st}</p>}
      <p className="sv-priv">적어 주신 이름과 연락처는 담당 사역자에게만 전달되며, 홈페이지에 공개되지 않습니다.</p>
    </form>
  );
}
