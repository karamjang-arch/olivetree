"use client";
import { useState } from "react";
import { DEPTS } from "../lib/apply";

export default function ApplyForm({ id, form, title }) {
  const bday = form === "생일한상";
  const [f, setF] = useState({ name: "", dept: "", phone: "", count: 1, birth: "", hideYear: false, ride: false, addr: "", helper: false, memo: "", website: "" });
  const [st, setSt] = useState("");
  const set = (k, v) => setF({ ...f, [k]: v });
  const send = async (e) => {
    e.preventDefault();
    if (!f.dept) { setSt("부서를 골라 주세요."); return; }
    setSt("sending");
    const r = await fetch("/api/apply", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, event: id }) });
    const j = await r.json().catch(() => ({}));
    setSt(r.ok ? "done" : j.error || "보내지 못했습니다.");
  };
  if (st === "done") return (
    <div className="pf-done ap"><b>신청이 접수되었습니다.</b><p>{bday ? "생일한상에서 함께 축하하기를 기다립니다." : `「${title}」에서 뵙기를 기다립니다.`} 준비하는 팀이 필요하면 연락을 드리겠습니다.</p></div>
  );
  const opts = DEPTS[bday ? "생일한상" : "기본"];
  return (
    <form className="pf ap" onSubmit={send}>
      <label>이름 <small>(필수)</small><input value={f.name} onChange={(e) => set("name", e.target.value)} required maxLength={60} /></label>
      <fieldset className={`n${opts.length}`}><legend>부서 <small>(필수)</small></legend>
        {opts.map((v) => <label key={v} className={`pf-opt${f.dept === v ? " on" : ""}`}><input type="radio" name="dept" checked={f.dept === v} onChange={() => set("dept", v)} /><b>{v}</b></label>)}
      </fieldset>
      {bday && (
        <div className="ap-birth">
          <label>생년월일 <small>(필수)</small><input type="date" value={f.birth} onChange={(e) => set("birth", e.target.value)} required /></label>
          <label className="pf-chk"><input type="checkbox" checked={f.hideYear} onChange={(e) => set("hideYear", e.target.checked)} />태어난 해는 밝히지 않을게요 <small>(생일 날짜만 저장합니다)</small></label>
        </div>
      )}
      <div className="rg-two">
        <label>연락처 <small>(필수) 전화번호 또는 카톡 연결 번호</small><input value={f.phone} onChange={(e) => set("phone", e.target.value)} inputMode="tel" required /></label>
        {!bday && <label>인원 <small>본인 포함</small><input type="number" min={1} max={30} value={f.count} onChange={(e) => set("count", e.target.value)} /></label>}
      </div>
      {bday && (
        <div className="ap-ride">
          <label className="pf-chk"><input type="checkbox" checked={f.ride} onChange={(e) => set("ride", e.target.checked)} />라이드가 필요해요</label>
          {f.ride && <label>주소 <small>(필수) 픽업할 곳</small><input value={f.addr} onChange={(e) => set("addr", e.target.value)} required maxLength={300} /></label>}
          <label className="pf-chk"><input type="checkbox" checked={f.helper} onChange={(e) => set("helper", e.target.checked)} />차가 있어서 라이드를 도울 수 있어요</label>
        </div>
      )}
      <label>남기실 말씀 <small>알레르기, 함께 오는 분 등</small><textarea rows={3} value={f.memo} onChange={(e) => set("memo", e.target.value)} /></label>
      <input className="pf-hp" tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set("website", e.target.value)} aria-hidden="true" />
      <button type="submit" disabled={st === "sending"}>{st === "sending" ? "보내는 중…" : "신청하기"}</button>
      {st && st !== "sending" && <p className="pf-err">{st}</p>}
    </form>
  );
}
