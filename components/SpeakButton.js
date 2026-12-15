"use client";
import { useState, useEffect } from "react";

const LS_SLOW = "gr_tts_slow";
let _voice = undefined; // undefined = not resolved yet

function resolveVoice() {
  if (_voice !== undefined) return _voice;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const PREFER = ["Samantha", "Google US English", "Google English"];
  for (const name of PREFER) {
    const v = voices.find((v) => v.name.includes(name));
    if (v) { _voice = v; return v; }
  }
  _voice = voices.find((v) => v.lang === "en-US") || null;
  return _voice;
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
    <button className={`gr-slider-btn gr-slow-btn${slow ? " on" : ""}`} onClick={toggle} title="느리게 (0.7×)" type="button">
      🐢
    </button>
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
    if (voice) utter.voice = voice;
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
