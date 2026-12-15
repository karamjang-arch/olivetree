"use client";
import { useState, useEffect } from "react";

const RETRY_DAYS = 3;
const LS_KEY = "grammar_wrong";

function loadWrong() {
  if (typeof window === "undefined") return {};
  try { return JSON.parse(localStorage.getItem(LS_KEY) || "{}"); } catch { return {}; }
}
function saveWrong(m) { try { localStorage.setItem(LS_KEY, JSON.stringify(m)); } catch {} }
function markWrong(key) { const m = loadWrong(); m[key] = Date.now(); saveWrong(m); }
function markRight(key) { const m = loadWrong(); delete m[key]; saveWrong(m); }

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
            <button key={i} className={cls} disabled={checked}
              onClick={() => { setVal(o); setChecked(true); onResult(o === q.Answer); }}>
              {o}
            </button>
          );
        })}
        {checked && <div className="fb">{val === q.Answer ? "Correct!" : `Answer: ${q.Answer}`}{q.ExplainKo ? ` — ${q.ExplainKo}` : ""}</div>}
      </div>
    );
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!checked) { setChecked(true); onResult(val.trim() === q.Answer.trim()); } }} className="gr-blank-form">
      <input type="text" value={val} onChange={(e) => setVal(e.target.value)} disabled={checked} placeholder="answer here" className="gr-blank-input" />
      {!checked && <button type="submit" className="btn" disabled={!val.trim()}>Check</button>}
      {checked && <div className="fb">{val.trim() === q.Answer.trim() ? "Correct!" : `Answer: ${q.Answer}`}{q.ExplainKo ? ` — ${q.ExplainKo}` : ""}</div>}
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
      {picked !== null && <div className="fb">{picked === q.Answer ? "Correct!" : `Answer: ${q.Answer}`}{q.ExplainKo ? ` — ${q.ExplainKo}` : ""}</div>}
    </div>
  );
}

function TextQ({ q, onResult, placeholder = "type here" }) {
  const [val, setVal] = useState("");
  const [checked, setChecked] = useState(false);
  const correct = val.trim().toLowerCase() === q.Answer.trim().toLowerCase();
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!checked) { setChecked(true); onResult(correct); } }} className="gr-blank-form">
      <input type="text" value={val} onChange={(e) => setVal(e.target.value)} disabled={checked} placeholder={placeholder} className="gr-blank-input" />
      {!checked && <button type="submit" className="btn" disabled={!val.trim()}>Check</button>}
      {checked && <div className="fb">{correct ? "Correct!" : `Answer: ${q.Answer}`}{q.ExplainKo ? ` — ${q.ExplainKo}` : ""}</div>}
    </form>
  );
}

function QuizItem({ q, index, onResult }) {
  const typeLabel = { Blank: "Fill-in", Choice: "Choose", FindError: "Find Error", KoToEn: "Korean → English", Reorder: "Reorder" }[q.Type] || q.Type;
  return (
    <div className="q">
      <div className="qn">{index + 1}. <span className="qref">{typeLabel}</span></div>
      <div className="qt">{q.Prompt}</div>
      {q.Type === "KoToEn" && q.KoHint && (
        <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 5, lineHeight: 1.6 }}>{q.KoHint}</div>
      )}
      {q.Type === "Blank" && <BlankQ q={q} onResult={onResult} />}
      {q.Type === "Choice" && <ChoiceQ q={q} onResult={onResult} />}
      {q.Type === "FindError" && <TextQ q={q} onResult={onResult} placeholder="corrected sentence" />}
      {q.Type === "KoToEn" && <TextQ q={q} onResult={onResult} placeholder="in English" />}
    </div>
  );
}

export default function GrammarQuiz({ items }) {
  const [results, setResults] = useState({});
  const done = Object.keys(results).length;
  const score = items.filter((_, i) => results[i] === true).length;

  useEffect(() => {
    items.forEach((q, i) => {
      if (results[i] === true) markRight(q.Key);
      else if (results[i] === false) markWrong(q.Key);
    });
  }, [results]);

  if (!items || items.length === 0) {
    return <div className="q" style={{ color: "var(--muted)", fontSize: 15, paddingTop: 12 }}>No quiz yet.</div>;
  }

  return (
    <div className="quiz">
      {items.map((q, i) => (
        <QuizItem key={q.Key} q={q} index={i} onResult={(ok) => setResults((prev) => ({ ...prev, [i]: ok }))} />
      ))}
      {done === items.length && (
        <div className="score">{score} of {items.length} correct</div>
      )}
    </div>
  );
}
