"use client";
import { useState, useEffect } from "react";

const LS_SLOW = "gr_tts_slow";
let _voice = undefined; // undefined = not resolved yet

const LS_VOICE = "gr_tts_voice";

function englishVoices() {
  if (typeof window === "undefined" || !window.speechSynthesis) return [];
  return window.speechSynthesis.getVoices().filter((v) => /^en[-_]/i.test(v.lang));
}

// 고급 음성 점수: Premium > Enhanced > Siri/Neural/Natural > 일반. en-US 우선.
function score(v) {
  const n = v.name;
  let s = 0;
  if (/premium/i.test(n)) s += 40;
  else if (/enhanced|향상/i.test(n)) s += 30;
  else if (/neural|natural|siri/i.test(n)) s += 25;
  if (/Samantha|Ava|Zoe|Evan|Nathan|Allison|Susan|Tom|Google US English/.test(n)) s += 5;
  if (/en[-_]US/i.test(v.lang)) s += 3;
  if (v.localService) s += 1;
  return s;
}

function resolveVoice() {
  if (_voice !== undefined && _voice !== null) return _voice;
  const voices = englishVoices();
  if (!voices.length) return null;
  let saved = null;
  try { saved = localStorage.getItem(LS_VOICE); } catch {}
  const pick = (saved && voices.find((v) => v.name === saved)) ||
    [...voices].sort((a, b) => score(b) - score(a))[0];
  _voice = pick || null;
  return _voice;
}

function VoicePicker() {
  const [voices, setVoices] = useState([]);
  const [cur, setCur] = useState("");
  useEffect(() => {
    if (!window.speechSynthesis) return;
    const load = () => {
      const vs = englishVoices().sort((a, b) => score(b) - score(a));
      setVoices(vs);
      _voice = undefined;
      const v = resolveVoice();
      setCur(v ? v.name : "");
    };
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", load);
  }, []);
  if (!voices.length) return null;
  function change(e) {
    const name = e.target.value;
    setCur(name);
    try { localStorage.setItem(LS_VOICE, name); } catch {}
    _voice = undefined;
    const v = resolveVoice();
    if (v && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance("Grace and peace to you.");
      u.voice = v; u.lang = v.lang; u.rate = 0.9;
      window.speechSynthesis.speak(u);
    }
  }
  return (
    <select className="gr-voice-select" value={cur} onChange={change} title="목소리 고르기" aria-label="voice"
      style={{ maxWidth: 150, fontSize: 13, padding: "4px 6px", borderRadius: 8, border: "1px solid var(--line)", background: "transparent", color: "inherit" }}>
      {voices.map((v) => (
        <option key={v.name} value={v.name}>{v.name.replace(/\s*\(.*?\)\s*/g, " ").trim()}{/premium/i.test(v.name) ? " ★★" : /enhanced|향상/i.test(v.name) ? " ★" : ""}</option>
      ))}
    </select>
  );
}

export function SlowToggle() {
  const [slow, setSlow] = useState(false);
  useEffect(() => { setSlow(localStorage.getItem(LS_SLOW) === "1"); }, []);
  function toggle() {
    const next = !slow;
    setSlow(next);
    localStorage.setItem(LS_SLOW, next ? "1" : "0");
  }
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
      <button className={`gr-slider-btn gr-slow-btn${slow ? " on" : ""}`} onClick={toggle} title="느리게 (0.7×)" type="button">
        🐢
      </button>
      <VoicePicker />
    </span>
  );
}

export default function SpeakButton({ text, audioUrl }) {
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.addEventListener("voiceschanged", () => { _voice = undefined; });
    }
  }, []);

  function speak() {
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      setPlaying(true);
      audio.onended = () => setPlaying(false);
      audio.onerror = () => setPlaying(false);
      audio.play().catch(() => setPlaying(false));
      return;
    }
    if (!window.speechSynthesis) return;
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      setPlaying(false);
      return;
    }
    const slow = localStorage.getItem(LS_SLOW) === "1";
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-US";
    utter.rate = slow ? 0.7 : 0.9;
    const voice = resolveVoice();
    if (voice) { utter.voice = voice; utter.lang = voice.lang; }
    utter.onstart = () => setPlaying(true);
    utter.onend = () => setPlaying(false);
    utter.onerror = () => setPlaying(false);
    window.speechSynthesis.speak(utter);
  }

  return (
    <button className={`gr-speak-btn${playing ? " playing" : ""}`} onClick={speak} title="발음 듣기" aria-label="play pronunciation" type="button">
      🔊
    </button>
  );
}
