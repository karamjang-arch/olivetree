"use client";
import { useState } from "react";

const LEVEL_LABELS = ["전체 보기", "문법 목표 가림", "동사구 가림", "첫 글자만", "한국어만"];

const FUNCTION_WORDS = new Set([
  "a","an","the","is","are","am","was","were","be","been","being",
  "have","has","had","do","does","did","will","would","shall","should",
  "may","might","can","could","must","need","ought","used","dare",
  "i","you","he","she","it","we","they","me","him","her","us","them",
  "my","your","his","its","our","their","mine","yours","ours","theirs",
  "this","that","these","those","what","which","who","whom","whose",
  "and","but","or","nor","so","yet","for","nor",
  "in","on","at","to","for","of","with","by","from","up","about","into","through","during",
  "not","no","never","always","just","very","also","too","only","even","still","yet","already",
  "if","when","while","because","although","though","unless","until","since","after","before","as",
]);

function tokenize(str) {
  return str.match(/[\w']+|[^\w\s]/g) || [];
}

function detectVerbPhraseIndices(tokens) {
  const MODALS = new Set(["can","could","will","would","shall","should","may","might","must","need","dare","used"]);
  const BEDO = new Set(["am","is","are","was","were","be","been","being","have","has","had","do","does","did"]);
  const ADV = new Set(["not","n't","never","also","just","still","already","yet","always","only","even"]);
  const mask = new Set();
  for (let i = 0; i < tokens.length; i++) {
    const w = tokens[i].toLowerCase().replace(/[^a-z']/g, "");
    if (!w || (!MODALS.has(w) && !BEDO.has(w))) continue;
    mask.add(i);
    let j = i + 1;
    while (j < tokens.length) {
      const nw = tokens[j].toLowerCase().replace(/[^a-z']/g, "");
      if (!nw) { j++; continue; }
      if (ADV.has(nw)) { mask.add(j); j++; continue; }
      mask.add(j);
      break;
    }
  }
  return mask;
}

function maskWord(word, level, masked, revealed, onReveal, idx) {
  if (!masked) return <span key={idx}>{word} </span>;
  if (revealed.has(idx)) return <span key={idx} className="gr-revealed" onClick={() => onReveal(idx)}>{word} </span>;
  if (level === 3) {
    const first = word[0] || "_";
    return (
      <span key={idx} className="gr-masked" onClick={() => onReveal(idx)} title="누르면 보임">
        {first}<span className="gr-mask-rest">{"_".repeat(Math.max(word.length - 1, 2))}</span>{" "}
      </span>
    );
  }
  return (
    <span key={idx} className="gr-masked" onClick={() => onReveal(idx)} title="누르면 보임">
      {"_".repeat(Math.max(word.length, 3))}{" "}
    </span>
  );
}

function MaskedText({ en, targets, level }) {
  const [revealed, setRevealed] = useState(new Set());
  const tokens = tokenize(en);
  const targetSet = new Set((targets || "").split(",").map((t) => t.trim().toLowerCase()).filter(Boolean));
  const verbIndices = level >= 2 ? detectVerbPhraseIndices(tokens) : new Set();

  const toggle = (i) => setRevealed((prev) => { const n = new Set(prev); n.has(i) ? n.delete(i) : n.add(i); return n; });

  return (
    <span className="gr-sentence-text">
      {tokens.map((tok, i) => {
        const w = tok.toLowerCase().replace(/[^a-z']/g, "");
        let masked = false;
        if (level === 1) masked = targetSet.has(w) || targetSet.has(tok.toLowerCase());
        else if (level === 2) masked = targetSet.has(w) || verbIndices.has(i);
        else if (level === 3) masked = !FUNCTION_WORDS.has(w) && /[a-z]/.test(w);
        return maskWord(tok, level, masked, revealed, toggle, i);
      })}
    </span>
  );
}

function SentenceCard({ sentence, level }) {
  const src = sentence.Source === "Murphy" ? "EGU" : sentence.Source === "MySermon" ? "설교" : sentence.Source === "NKJV" ? "NKJV" : sentence.Source || "";
  return (
    <div className="gr-sent">
      <div className="gr-sent-meta">
        <span className="gr-src">{src}</span>
        {sentence.SourceRef && <span className="gr-ref">{sentence.SourceRef}</span>}
        {sentence.Priority === 3 && <span className="gr-badge">암송</span>}
      </div>
      {level < 4
        ? <div className="gr-sent-en"><MaskedText en={sentence.En} targets={sentence.Targets} level={level} /></div>
        : null}
      {sentence.Ko && <div className="gr-sent-ko" style={level === 4 ? { fontSize: 17 } : {}}>{sentence.Ko}</div>}
      {sentence.SpokenNote && <div className="gr-spoken-note">💬 {sentence.SpokenNote}</div>}
    </div>
  );
}

export default function GrammarSentences({ sentences, initialLevel = 0 }) {
  const [level, setLevel] = useState(initialLevel);

  if (!sentences || sentences.length === 0) return null;

  return (
    <div className="gr-sentences">
      <div className="gr-slider-wrap">
        <div className="gr-slider-labels">
          {LEVEL_LABELS.map((l, i) => (
            <button key={i} className={`gr-slider-btn${level === i ? " on" : ""}`} onClick={() => setLevel(i)}>{i === 0 ? "全" : i}</button>
          ))}
        </div>
        <div className="gr-slider-label">{LEVEL_LABELS[level]}</div>
      </div>
      <div className="gr-sent-list">
        {sentences.map((s) => <SentenceCard key={s.Key} sentence={s} level={level} />)}
      </div>
    </div>
  );
}
