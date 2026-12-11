"use client";
import { useState } from "react";

const Q = [
  ["dept", "부서", [["주일학교", "영유아·초등·중고등학생"], ["청년부", "고등학교 졸업 ~ 30대 미혼"], ["장년부", "기혼 및 40대 이상"]]],
  ["sex", "성별", [["남"], ["여"]]],
  ["faith", "신급", [["원입(세례받지 않음)", "처음 오셨거나 아직 세례를 받지 않으신 분"], ["세례", "이전에 세례를 받으신 분(군교회 포함)"], ["입교", "유아세례 후 입교하신 분"], ["유아세례", "유아 때 세례를 받으신 분"]]],
];
const ROLES = ["모름", "학생", "성도", "집사", "안수집사", "권사", "장로"];

export default function RegisterForm() {
  const [f, setF] = useState({ name: "", dept: "", sex: "", faith: "", role: "", birth: "", phone: "", email: "", family: "", website: "" });
  const [st, setSt] = useState("");
  const set = (k, v) => setF({ ...f, [k]: v });
  const send = async (e) => {
    e.preventDefault();
    if (!f.dept || !f.sex || !f.faith || !f.role) { setSt("부서·성별·신급·직분을 골라 주세요."); return; }
    setSt("sending");
    const r = await fetch("/api/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    const j = await r.json().catch(() => ({}));
    setSt(r.ok ? "done" : j.error || "보내지 못했습니다.");
  };
  if (st === "done") return <div className="pf-done rg"><b>퍼듀의 가족이 되신 것을 환영합니다.</b><p>새가족팀이 곧 연락을 드리고, 웰컴테이블(새가족환영회)을 안내해 드리겠습니다.</p></div>;
  return (
    <form className="pf rg" onSubmit={send}>
      <label>성함 <small>(필수)</small><input value={f.name} onChange={(e) => set("name", e.target.value)} required maxLength={60} /></label>
      {Q.map(([k, t, opts]) => (
        <fieldset key={k} className={`n${opts.length}`}><legend>{t} <small>(필수)</small></legend>
          {opts.map(([v, d]) => <label key={v} className={`pf-opt${f[k] === v ? " on" : ""}`}><input type="radio" name={k} checked={f[k] === v} onChange={() => set(k, v)} /><b>{v}</b>{d && <span>{d}</span>}</label>)}
        </fieldset>
      ))}
      <label>직분 <small>(필수)</small>
        <select value={f.role} onChange={(e) => set("role", e.target.value)} required><option value="">선택</option>{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
      </label>
      <label>생일 <small>연도를 밝히고 싶지 않으시면 올해 날짜로 골라 주세요</small><input type="date" value={f.birth} onChange={(e) => set("birth", e.target.value)} /></label>
      <div className="rg-two">
        <label>연락처 <small>전화번호 또는 카톡 연결 번호</small><input value={f.phone} onChange={(e) => set("phone", e.target.value)} inputMode="tel" /></label>
        <label>이메일<input type="email" value={f.email} onChange={(e) => set("email", e.target.value)} /></label>
      </div>
      <label>함께 등록하는 가족 <small>이름·성별·세례 여부, 자녀는 생년월일까지 적어 주세요</small><textarea rows={4} value={f.family} onChange={(e) => set("family", e.target.value)} placeholder={"예) 홍길순 / 여 / 세례\n홍아름 / 여 / 2019-05-02 / 유아세례"} /></label>
      <input className="pf-hp" tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set("website", e.target.value)} aria-hidden="true" />
      <button type="submit" disabled={st === "sending"}>{st === "sending" ? "보내는 중…" : "등록카드 보내기"}</button>
      {st && st !== "sending" && <p className="pf-err">{st}</p>}
    </form>
  );
}
