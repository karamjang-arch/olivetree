"use client";
import { useState } from "react";
import { SERVE_DEPTS, SERVE_INSTR } from "../lib/serve";

// 사역 신청 폼(지금은 블리스 앙상블). 접수 내용은 공개 화면에 나오지 않는다.
export default function ServeForm({ ministry, name }) {
  const [f, setF] = useState({ name: "", phone: "", dept: "", baptism: false, kind: "", instrument: "", website: "" });
  const [st, setSt] = useState("");
  const set = (k, v) => setF({ ...f, [k]: v });
  const send = async (e) => {
    e.preventDefault();
    if (!f.dept || !f.kind) { setSt("소속부서와 악기 분류를 골라 주세요."); return; }
    if (!f.baptism) { setSt("세례교인만 신청하실 수 있습니다. 세례 확인에 체크해 주세요."); return; }
    setSt("sending");
    const r = await fetch("/api/serve", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, baptism: "세례 받음", ministry }) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    setSt(r?.ok ? "done" : j.error || "보내지 못했습니다.");
  };
  if (st === "done") return <div className="pf-done rg"><b>신청이 접수되었습니다.</b><p>「{name}」 사역에 함께해 주셔서 감사합니다. 담당자가 곧 연락을 드리겠습니다.</p></div>;
  const Pick = ({ k, t, opts }) => (
    <fieldset className={`n${opts.length}`}><legend>{t} <small>(필수)</small></legend>
      {opts.map((v) => <label key={v} className={`pf-opt${f[k] === v ? " on" : ""}`}><input type="radio" name={k} checked={f[k] === v} onChange={() => set(k, v)} /><b>{v}</b></label>)}
    </fieldset>
  );
  return (
    <form className="pf rg" onSubmit={send}>
      <div className="rg-two">
        <label>이름 <small>(필수)</small><input value={f.name} onChange={(e) => set("name", e.target.value)} required maxLength={60} autoComplete="name" /></label>
        <label>연락처 <small>(필수) 전화번호 또는 카톡 연결 번호</small><input value={f.phone} onChange={(e) => set("phone", e.target.value)} inputMode="tel" required maxLength={40} autoComplete="tel" /></label>
      </div>
      {Pick({ k: "dept", t: "소속부서", opts: SERVE_DEPTS })}
      <div className="sv-bap"><b>세례 <small>(필수) 세례교인만 신청하실 수 있습니다</small></b>
        <label className="pf-chk"><input type="checkbox" checked={f.baptism} onChange={(e) => set("baptism", e.target.checked)} />세례를 받았습니다</label>
      </div>
      {Pick({ k: "kind", t: "클래식 악기", opts: SERVE_INSTR })}
      <label>악기명 <small>(필수) 예: 플루트, 바이올린, 첼로</small><input value={f.instrument} onChange={(e) => set("instrument", e.target.value)} required maxLength={60} /></label>
      <input className="pf-hp" tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set("website", e.target.value)} aria-hidden="true" />
      <button type="submit" disabled={st === "sending"}>{st === "sending" ? "보내는 중…" : "신청하기"}</button>
      {st && st !== "sending" && <p className="pf-err">{st}</p>}
      <p className="sv-priv">적어 주신 이름과 연락처는 담당 사역자에게만 전달되며, 홈페이지에 공개되지 않습니다.</p>
    </form>
  );
}
