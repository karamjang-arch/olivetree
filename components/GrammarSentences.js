"use client";
import { useState } from "react";
import SpeakButton, { SlowToggle } from "./SpeakButton";

const LEVEL_LABELS = ["All", "Key", "Verb", "Hint", "Korean"];

const FUNCTION_WORDS = new Set([
  "a","an","the","is","are","am","was","were","be","been","being",
  "have","has","had","do","does","did","will","would","shall","should",
  "may","might","can","could","must","need","ought","used","dare",
  "i","you","he","she","it","we","they","me","him","her","us","them",
  "my","your","his","its","our","their","mine","yours","ours","theirs",
  "this","that","these","those","what","which","who","whom","whose",
  "and","but","or","nor","so","yet","for",
  "in","on","at","to","for","of","with","by","from","up","about","into","through","during",
  "not","no","never","always","just","very","also","too","only","even","still","already",
  "if","when","while","because","although","though","unless","until","since","after","before","as",
]);

function tokenize(str) {
  return str.match(/[\w''’‘]+|[^\w\s]/g) || [];
}

// returns set of token indices that are part of any target phrase
function buildTargetMask(tokens, targetsStr) {
  const norm = (s) => s.toLowerCase().replace(/['’‘]/g, "'");
  const phrases = (targetsStr || "").split(",").map((s) => s.trim()).filter(Boolean);
  const masked = new Set();
  for (const phrase of phrases) {
    const pToks = tokenize(phrase).map(norm);
    if (!pToks.length) continue;
    for (let i = 0; i <= tokens.length - pToks.length; i++) {
      let ok = true;
      for (let j = 0; j < pToks.length; j++) {
        if (norm(tokens[i + j]) !== pToks[j]) { ok = false; break; }
      }
      if (ok) for (let j = 0; j < pToks.length; j++) masked.add(i + j);
    }
  }
  return masked;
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

// no trailing space if next token is closing punctuation
function trailSpace(tokens, i) {
  const next = tokens[i + 1];
  if (!next) return "";
  return /^[.,!?;:)'"'"\]}>]/.test(next) ? "" : " ";
}

function MaskedText({ en, targets, level }) {
  const [revealed, setRevealed] = useState(new Set());
  const tokens = tokenize(en);
  const targetMask = (level === 1 || level === 2) ? buildTargetMask(tokens, targets) : new Set();
  const verbIndices = level >= 2 ? detectVerbPhraseIndices(tokens) : new Set();

  const toggle = (i) => setRevealed((prev) => {
    const n = new Set(prev);
    n.has(i) ? n.delete(i) : n.add(i);
    return n;
  });

  return (
    <span className="gr-sentence-text">
      {tokens.map((tok, i) => {
        const w = tok.toLowerCase().replace(/[^a-z']/g, "");
        let masked = false;
        if (level === 1) masked = targetMask.has(i);
        else if (level === 2) masked = targetMask.has(i) || verbIndices.has(i);
        else if (level === 3) masked = !FUNCTION_WORDS.has(w) && /[a-z]/.test(w);

        const sp = trailSpace(tokens, i);

        if (!masked) return <span key={i}>{tok}{sp}</span>;
        if (revealed.has(i)) return <span key={i} className="gr-revealed" onClick={() => toggle(i)}>{tok}{sp}</span>;
        if (level === 3) {
          return (
            <span key={i} className="gr-masked" onClick={() => toggle(i)} title="tap to reveal">
              {tok[0]}<span className="gr-mask-rest">{"_".repeat(Math.max(tok.length - 1, 2))}</span>{sp}
            </span>
          );
        }
        return (
          <span key={i} className="gr-masked" onClick={() => toggle(i)} title="tap to reveal">
            {"_".repeat(Math.max(tok.length, 3))}{sp}
          </span>
        );
      })}
    </span>
  );
}

function SentenceCard({ sentence, level }) {
  const src = { Murphy: "EGU", MySermon: "Pastor Jang", NKJV: "NKJV", Keller: "Keller" }[sentence.Source] || sentence.Source || "";
  return (
    <div className="gr-sent">
      <div className="gr-sent-meta">
        <span className="gr-src">{src}</span>
        {sentence.SourceRef && <span className="gr-ref">{sentence.SourceRef}</span>}
        {sentence.Priority === 3 && <span className="gr-badge">Memorize</span>}
        <SpeakButton text={sentence.En} audioUrl={sentence.AudioUrl} />
      </div>
      {level < 4 && (
        <div className="gr-sent-en">
          <MaskedText en={sentence.En} targets={sentence.Targets} level={level} />
        </div>
      )}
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
          {LEVEL_LABELS.map((label, i) => (
            <button key={i} className={`gr-slider-btn${level === i ? " on" : ""}`} onClick={() => setLevel(i)}>
              {label}
            </button>
          ))}
          <SlowToggle />
        </div>
      </div>
      <div className="gr-sent-list">
        {sentences.map((s) => <SentenceCard key={s.Key} sentence={s} level={level} />)}
      </div>
    </div>
  );
}
