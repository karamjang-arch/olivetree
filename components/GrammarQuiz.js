"use client";
import { useState, useEffect } from "react";

const RETRY_DAYS = 3;
const LS_KEY = "grammar_wrong";

function loadWrong() {
  if (typeof window === "undefined") return {};
  try { return JSON.parse(localStorage.getItem(LS_KEY) || "{}"); } catch { return {}; }
}

function saveWrong(map) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(map)); } catch {}
}

function markWrong(key) {
  const m = loadWrong();
  m[key] = Date.now();
  saveWrong(m);
}

function markRight(key) {
  const m = loadWrong();
  delete m[key];
  saveWrong(m);
}

export function getDueRetry(allQuiz, unitKey) {
  const m = loadWrong();
  const now = Date.now();
  const retryMs = RETRY_DAYS * 86400000;
  return allQuiz.filter((q) => {
    if (q.Unit === unitKey) return false;
    const t = m[q.Key];
    return t && now - t >= retryMs;
  });
}

function BlankQ({ q, onResult }) {
  const [val, setVal] = useState("");
  const [checked, setChecked] = useState(false);
  const opts = q.Options ? q.Options.split("|") : null;

  if (opts) {
    return (
      <div className="opts">
        {opts.map((o, i) => {
          let cls = "opt";
          if (checked && o === q.Answer) cls += " right";
          else if (checked && o === val) cls += " wrong";
          return (
            <button key={i} className={cls} disabled={checked} onClick={() => { setVal(o); setChecked(true); onResult(o === q.Answer); }}>
              {o}
            </button>
          );
        })}
        {checked && <div className="fb">{val === q.Answer ? "정답입니다." : `정답: ${q.Answer}`} {q.ExplainKo && <span>{q.ExplainKo}</span>}</div>}
      </div>
    );
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!checked) { setChecked(true); onResult(val.trim() === q.Answer.trim()); } }} className="gr-blank-form">
      <input
        type="text"
        value={val}
        onChange={(e) => setVal(e.target.value)}
        disabled={checked}
        placeholder="정답 입력"
        className="gr-blank-input"
      />
      {!checked && <button type="submit" className="btn" disabled={!val.trim()}>확인</button>}
      {checked && <div className="fb">{val.trim() === q.Answer.trim() ? "정답입니다." : `정답: ${q.Answer}`} {q.ExplainKo && <span>{q.ExplainKo}</span>}</div>}
    </form>
  );
}

function ChoiceQ({ q, onResult }) {
  const [picked, setPicked] = useState(null);
  const opts = (q.Options || "").split("|").filter(Boolean);
  return (
    <div className="opts">
      {opts.map((o, i) => {
        let cls = "opt";
        if (picked !== null && o === q.Answer) cls += " right";
        else if (picked !== null && o === picked) cls += " wrong";
        return (
          <button key={i} className={cls} disabled={picked !== null}
            onClick={() => { setPicked(o); onResult(o === q.Answer); }}>
            {o}
          </button>
        );
      })}
      {picked !== null && <div className="fb">{picked === q.Answer ? "정답입니다." : `정답: ${q.Answer}`} {q.ExplainKo && <span>{q.ExplainKo}</span>}</div>}
    </div>
  );
}

function TextQ({ q, onResult, placeholder = "입력" }) {
  const [val, setVal] = useState("");
  const [checked, setChecked] = useState(false);
  const correct = checked && val.trim().toLowerCase() === q.Answer.trim().toLowerCase();
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!checked) { setChecked(true); onResult(val.trim().toLowerCase() === q.Answer.trim().toLowerCase()); } }} className="gr-blank-form">
      <input type="text" value={val} onChange={(e) => setVal(e.target.value)} disabled={checked} placeholder={placeholder} className="gr-blank-input" />
      {!checked && <button type="submit" className="btn" disabled={!val.trim()}>확인</button>}
      {checked && <div className="fb">{correct ? "정답입니다." : `정답: ${q.Answer}`} {q.ExplainKo && <span>{q.ExplainKo}</span>}</div>}
    </form>
  );
}

function QuizItem({ q, index, onResult }) {
  const typeLabel = { Blank: "빈칸", Choice: "선택", FindError: "오류 찾기", KoToEn: "한→영", Reorder: "순서" }[q.Type] || q.Type;
  return (
    <div className="q">
      <div className="qn">{index + 1}. <span className="qref">{typeLabel}</span></div>
      <div className="qt">{q.Prompt}</div>
      {q.Type === "Blank" && <BlankQ q={q} onResult={onResult} />}
      {q.Type === "Choice" && <ChoiceQ q={q} onResult={onResult} />}
      {q.Type === "FindError" && <TextQ q={q} onResult={onResult} placeholder="고친 문장 입력" />}
      {q.Type === "KoToEn" && <TextQ q={q} onResult={onResult} placeholder="영어로 입력" />}
    </div>
  );
}

export default function GrammarQuiz({ items, retryItems = [] }) {
  const all = [...items, ...retryItems];
  const [results, setResults] = useState({});
  const done = Object.keys(results).length;
  const score = all.filter((_, i) => results[i] === true).length;

  useEffect(() => {
    all.forEach((q, i) => {
      if (results[i] === true) markRight(q.Key);
      else if (results[i] === false) markWrong(q.Key);
    });
  }, [results]);

  if (!all.length) return <div className="q" style={{ color: "var(--muted)", fontSize: 15 }}>이 유닛의 퀴즈가 아직 없습니다.</div>;

  return (
    <div className="quiz">
      {items.length > 0 && retryItems.length > 0 && (
        <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 12 }}>이 유닛: {items.length}문항 · 복습: {retryItems.length}문항</div>
      )}
      {all.map((q, i) => (
        <QuizItem key={q.Key} q={q} index={i} onResult={(ok) => setResults((prev) => ({ ...prev, [i]: ok }))} />
      ))}
      {done === all.length && (
        <div className="score">{all.length}문항 중 {score}문항 정답 🎉</div>
      )}
    </div>
  );
}
