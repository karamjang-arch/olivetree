"use client";
import SpeakButton from "./SpeakButton";

export default function GrammarExpressionCard({ ex }) {
  return (
    <div className="card" style={{ padding: "18px 20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 17 }}>{ex.Expression}</div>
          <div style={{ color: "var(--muted)", fontSize: 14, marginTop: 3 }}>{ex.Ko}</div>
        </div>
        <div style={{ display: "flex", gap: 6, flexShrink: 0, alignItems: "center" }}>
          {ex.Domain && <span className="gr-badge">{ex.Domain}</span>}
          {ex.Function && <span className="gr-badge gr-badge-fn">{ex.Function}</span>}
          <SpeakButton text={ex.Expression} />
        </div>
      </div>
      {ex.NuanceKo && <div style={{ marginTop: 10, fontSize: 14, color: "#3d4636" }}>{ex.NuanceKo}</div>}
      {ex.Mistake && <div style={{ marginTop: 6, fontSize: 13, color: "var(--muted)" }}>⚠ {ex.Mistake}</div>}
      {ex.Example && <div style={{ marginTop: 8, fontSize: 14, fontStyle: "italic", color: "var(--navy)" }}>"{ex.Example}"</div>}
    </div>
  );
}
