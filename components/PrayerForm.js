"use client";
import { useState } from "react";

const SCOPES = [["목회자", "목회자만 봅니다"], ["새벽기도", "새벽기도 시간에 함께 기도합니다"], ["리더십", "교회 리더십이 함께 기도합니다"]];
export default function PrayerForm() {
  const [f, setF] = useState({ name: "", text: "", scope: "목회자", contact: false, phone: "", website: "" });
  const [st, setSt] = useState("");
  const send = async (e) => {
    e.preventDefault(); setSt("sending");
    const r = await fetch("/api/prayer", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    const j = await r.json().catch(() => ({}));
    if (r.ok) setSt("done"); else setSt(j.error || "보내지 못했습니다.");
  };
  if (st === "done") return (
    <div className="pf-done"><b>기도제목을 받았습니다.</b><p>함께 기도하겠습니다. 주님의 평강이 함께하시기를 바랍니다.</p><button onClick={() => { setF({ ...f, text: "" }); setSt(""); }}>다른 기도제목 나누기</button></div>
  );
  return (
    <form className="pf" onSubmit={send}>
      <label>이름<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} maxLength={40} /></label>
      <label>기도제목<textarea value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} rows={6} required placeholder="나누고 싶은 기도제목을 적어 주세요." /></label>
      <fieldset><legend>누가 함께 기도할까요?</legend>
        {SCOPES.map(([k, d]) => (
          <label key={k} className={`pf-opt${f.scope === k ? " on" : ""}`}><input type="radio" name="scope" checked={f.scope === k} onChange={() => setF({ ...f, scope: k })} /><b>{k}</b><span>{d}</span></label>
        ))}
      </fieldset>
      <label className="pf-chk"><input type="checkbox" checked={f.contact} onChange={(e) => setF({ ...f, contact: e.target.checked })} /> 목사님의 연락을 받고 싶습니다 <small>(연락처도 남겨 주세요)</small></label>
      {f.contact && <label>연락처<input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="전화번호 또는 카톡 ID" required /></label>}
      <input className="pf-hp" tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} aria-hidden="true" />
      <button type="submit" disabled={st === "sending"}>{st === "sending" ? "보내는 중…" : "기도제목 보내기"}</button>
      {st && st !== "sending" && <p className="pf-err">{st}</p>}
    </form>
  );
}
