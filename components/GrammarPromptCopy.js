"use client";
import { useState } from "react";

function buildPastorPrompt(unit, sentences) {
  const six = sentences.slice(0, 6).map((s) => `• ${s.En}`).join("\n");
  const pron = unit.PronKo ? `Pronunciation focus: ${unit.PronKo}. ` : "";
  return `You are my English speaking coach. I am a Korean pastor who preaches in simple English. Today's grammar: ${unit.Title}. ${pron}Read each sentence below slowly, then ask me to repeat it. Listen and correct my pronunciation and grammar briefly in Korean. Then ask me one short question that makes me use today's grammar. Sentences:\n${six}`;
}

function buildKidsPrompt(unit, sentences) {
  const talkFirst = [...sentences.filter((s) => s.Source === "KidsTalk"), ...sentences.filter((s) => s.Source !== "KidsTalk")];
  const six = talkFirst.slice(0, 6).map((s) => `• ${s.En}`).join("\n");
  return `You are my English speaking coach. I am a Korean high school student who wants to speak natural English with friends. Today's grammar: ${unit.Title}. Read each sentence below slowly, then ask me to repeat it. Correct my pronunciation and grammar briefly in Korean. Then ask me one short question about school or friends using today's grammar. Sentences:\n${six}`;
}

export default function GrammarPromptCopy({ unit, sentences, kids = false }) {
  const [copied, setCopied] = useState(false);
  const prompt = kids ? buildKidsPrompt(unit, sentences) : buildPastorPrompt(unit, sentences);

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = prompt;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <div className="gr-prompt-wrap">
      <p style={{ fontSize: 14.5, color: "var(--muted)", marginBottom: 12 }}>
        제미나이 라이브 대화에 붙여넣으세요.
      </p>
      <button className="btn primary" onClick={copy}>
        {copied ? "복사됨 — 제미나이 라이브에 붙여 넣으세요" : "Gemini로 연습"}
      </button>
      <details style={{ marginTop: 14 }}>
        <summary style={{ fontSize: 13, color: "var(--muted)", cursor: "pointer" }}>프롬프트 미리보기</summary>
        <pre style={{ fontSize: 12.5, background: "#f5f3ec", padding: 14, borderRadius: 10, marginTop: 8, whiteSpace: "pre-wrap", wordBreak: "break-word", color: "var(--ink)" }}>{prompt}</pre>
      </details>
    </div>
  );
}
