"use client";
import { useState } from "react";

const SCOPES = [
  ["홈페이지까지", "소식지와 교회 홈페이지에 실어도 좋습니다"],
  ["소식지까지", "[이음] 소식지에만 실어 주세요"],
  ["목회자만", "목회자만 읽고 함께 기도합니다"],
];
const MAX = 3;
const NAS = "https://hushome2.quickconnect.to/sharing/R2x9asKK1"; // 사진이 많을 때 올리는 NAS 제보함

// 휴대폰 원본 사진은 한 장이 5MB를 넘기도 하므로 보내기 전에 긴 변 1600px로 줄인다
async function small(file) {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.85));
    return blob || file;
  } catch { return file; } // 브라우저가 못 여는 형식은 원본 그대로 보내고 서버가 판단한다
}

export default function IeumForm() {
  const [f, setF] = useState({ name: "", from: "", to: "", group: "", email: "", subscribe: true, phone: "", news: "", prayer: "", story: "", praise: "", scope: "홈페이지까지", agree: false, website: "" });
  const [photos, setPhotos] = useState([]);
  const [st, setSt] = useState("");
  const set = (k, v) => setF({ ...f, [k]: v });
  const pick = (e) => { setPhotos([...photos, ...Array.from(e.target.files || [])].slice(0, MAX)); e.target.value = ""; };
  const send = async (e) => {
    e.preventDefault();
    if (!f.agree) { setSt("안내를 읽고 동의에 체크해 주세요."); return; }
    setSt("sending");
    const fd = new FormData();
    for (const k of ["name", "from", "to", "group", "email", "phone", "news", "prayer", "story", "praise", "scope", "website"]) fd.append(k, f[k]);
    fd.append("subscribe", f.subscribe && f.email ? "1" : "0"); fd.append("agree", "1");
    for (const p of photos) fd.append("photos", await small(p), "photo.jpg");
    try {
      const r = await fetch("/api/ieum", { method: "POST", body: fd });
      const j = await r.json().catch(() => ({}));
      setSt(r.ok ? "done" : j.error || "보내지 못했습니다.");
    } catch { setSt("보내지 못했습니다. 인터넷 연결을 확인해 주세요."); }
  };
  if (st === "done") return <div className="pf-done ie"><b>소식을 전해 주셔서 감사합니다.</b><p>보내 주신 이야기를 기쁜 마음으로 읽고, 함께 기도하겠습니다.</p></div>;
  return (
    <form className="pf ie" onSubmit={send}>
      <p className="ie-note">적고 싶은 칸만 적으시면 됩니다. 성함만 필수입니다.</p>
      <label>성함 <small>(필수) 퍼듀에서 함께하신 가족 이름을 모두 적어 주셔도 좋습니다</small><input value={f.name} onChange={(e) => set("name", e.target.value)} required maxLength={80} /></label>
      <div className="rg-two">
        <label>퍼듀교회에 처음 오신 해<input value={f.from} onChange={(e) => set("from", e.target.value)} inputMode="numeric" placeholder="예) 2015" maxLength={4} /></label>
        <label>떠나신 해<input value={f.to} onChange={(e) => set("to", e.target.value)} inputMode="numeric" placeholder="예) 2019" maxLength={4} /></label>
      </div>
      <label>함께하셨던 공동체 <small>구역, 성가대, 예배팀, 작은불꽃 등</small><input value={f.group} onChange={(e) => set("group", e.target.value)} maxLength={200} /></label>

      <h3>소식지 [이음] 받기</h3>
      <label>이메일 <small>퍼듀 이메일은 졸업 후 닫히므로 개인 이메일을 권해 드립니다</small><input type="email" value={f.email} onChange={(e) => set("email", e.target.value)} /></label>
      <label className="pf-chk"><input type="checkbox" checked={f.subscribe} onChange={(e) => set("subscribe", e.target.checked)} />이 주소로 [이음] 소식지를 받겠습니다 <small>(주소가 바뀌신 분도 여기에 새 주소를 적어 주세요)</small></label>
      <label>연락처 <small>전화번호 또는 카톡 아이디</small><input value={f.phone} onChange={(e) => set("phone", e.target.value)} /></label>

      <h3>근황과 가족사진</h3>
      <label>요즘 어떻게 지내시는지 들려주세요<textarea rows={4} value={f.news} onChange={(e) => set("news", e.target.value)} maxLength={4000} /></label>
      <div className="ie-ph">
        <b>사진 <small>가족사진이나 퍼듀 시절 사진, {MAX}장까지</small></b>
        {photos.map((p, i) => <span key={i} className="ie-chip">{p.name}<button type="button" onClick={() => setPhotos(photos.filter((_, j) => j !== i))} aria-label="사진 빼기">×</button></span>)}
        {photos.length < MAX && <label className="ie-add">사진 고르기<input type="file" accept="image/*" multiple onChange={pick} /></label>}
        <small className="ie-nas">4장 이상이거나 옛 앨범처럼 자료가 많으시면 <a href={NAS} target="_blank" rel="noopener">이음 아카이브</a>에 올려 주세요. 올리신 뒤 어떤 사진인지 위 칸에 한 줄 적어 주시면 도움이 됩니다.</small>
      </div>

      <h3>기도 제목</h3>
      <label>함께 기도할 제목을 알려 주세요 <small>기도 제목은 홈페이지에 올리지 않습니다</small><textarea rows={4} value={f.prayer} onChange={(e) => set("prayer", e.target.value)} maxLength={4000} /></label>

      <h3>퍼듀교회에서의 이야기</h3>
      <label>기억에 남는 일이나 간증<textarea rows={6} value={f.story} onChange={(e) => set("story", e.target.value)} maxLength={8000} /></label>
      <label>칭찬합니다 <small>함께 신앙생활 하신 분 가운데 고마웠던 분의 성함과 시기, 그 이야기를 들려주세요</small><textarea rows={4} value={f.praise} onChange={(e) => set("praise", e.target.value)} maxLength={4000} /></label>

      <fieldset className="n3"><legend>보내 주신 글과 사진을 어디까지 나눌까요?</legend>
        {SCOPES.map(([v, d]) => <label key={v} className={`pf-opt${f.scope === v ? " on" : ""}`}><input type="radio" name="scope" checked={f.scope === v} onChange={() => set("scope", v)} /><b>{v}</b><span>{d}</span></label>)}
      </fieldset>
      <label className="pf-chk"><input type="checkbox" checked={f.agree} onChange={(e) => set("agree", e.target.checked)} />보내는 내용이 위에서 고른 범위 안에서 퍼듀교회의 기록으로 쓰이는 데 동의합니다. 실리기 전에 목회자가 먼저 읽습니다.</label>
      <input className="pf-hp" tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set("website", e.target.value)} aria-hidden="true" />
      <button type="submit" disabled={st === "sending"}>{st === "sending" ? "보내는 중…" : "소식 보내기"}</button>
      {st && st !== "sending" && <p className="pf-err">{st}</p>}
    </form>
  );
}
