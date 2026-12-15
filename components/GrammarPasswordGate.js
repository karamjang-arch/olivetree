"use client";
import { useState } from "react";

export default function GrammarPasswordGate() {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setErr(false);
    try {
      const r = await fetch("/api/grammar-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pw }),
      });
      if (r.ok) {
        window.location.reload();
      } else {
        setErr(true);
        setLoading(false);
      }
    } catch {
      setErr(true);
      setLoading(false);
    }
  }

  return (
    <div className="wrap narrow" style={{ paddingTop: 80, minHeight: "60vh", display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
      <div className="label">Grammar Practice Room</div>
      <h1 className="serif page-title" style={{ textAlign: "center" }}>그래마 연습실</h1>
      <p style={{ color: "var(--muted)", textAlign: "center", fontSize: 15 }}>비공개 페이지입니다. 비밀번호를 입력해 주세요.</p>
      <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 12, width: "100%", maxWidth: 320 }}>
        <input
          type="password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          placeholder="비밀번호"
          autoFocus
          style={{ padding: "12px 16px", borderRadius: 12, border: "1px solid var(--line)", font: "inherit", fontSize: 16 }}
        />
        {err && <p style={{ color: "#c0392b", fontSize: 14, margin: 0 }}>비밀번호가 맞지 않습니다.</p>}
        <button
          type="submit"
          disabled={loading || !pw}
          className="btn primary"
          style={{ cursor: loading ? "wait" : "pointer" }}
        >
          {loading ? "확인 중…" : "입장"}
        </button>
      </form>
    </div>
  );
}
