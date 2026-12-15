"use client";
import { useState } from "react";

function buildPrompt(unit, sentences) {
  const tenEn = sentences.slice(0, 10).map((s) => `• ${s.En}`).join("\n");
  return `[역할] 영어 회화 상대. 오늘의 문법을 연습하도록 도와줘.
[오늘의 문법] ${unit.Title}
[포인트] ${unit.PointKo || ""}
[예문 10개]
${tenEn}
[규칙]
- 한 번에 질문 하나만
- 내가 틀리면 즉시 고쳐 주고 다시 말하게 해
- 쉬운 단어만 사용
- 짧은 문장(12단어 이하) 위주`;
}

export default function GrammarPromptCopy({ unit, sentences }) {
  const [copied, setCopied] = useState(false);
  const prompt = buildPrompt(unit, sentences);

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = prompt;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  }

  return (
    <div className="gr-prompt-wrap">
      <p style={{ fontSize: 14.5, color: "var(--muted)", marginBottom: 12 }}>
        Claude 또는 Gemini 음성 대화에 붙여넣으세요.
      </p>
      <button className="btn primary" onClick={copy}>{copied ? "복사됨 ✓" : "대화 지시문 복사"}</button>
      <details style={{ marginTop: 14 }}>
        <summary style={{ fontSize: 13, color: "var(--muted)", cursor: "pointer" }}>지시문 미리보기</summary>
        <pre style={{ fontSize: 12.5, background: "#f5f3ec", padding: 14, borderRadius: 10, marginTop: 8, whiteSpace: "pre-wrap", wordBreak: "break-word", color: "var(--ink)" }}>{prompt}</pre>
      </details>
    </div>
  );
}
