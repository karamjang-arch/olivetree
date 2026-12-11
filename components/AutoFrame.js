"use client";
import { useRef } from "react";
// 같은 주소의 문서를 높이에 맞춰 그대로 보여 준다
export default function AutoFrame({ src, title }) {
  const r = useRef(null);
  const fit = () => { const f = r.current; if (!f) return; const d = f.contentDocument; if (d) f.style.height = d.documentElement.scrollHeight + 20 + "px"; };
  return <iframe ref={r} src={src} title={title} onLoad={() => { fit(); const d = r.current?.contentDocument; d && d.addEventListener("click", () => setTimeout(fit, 60)); d && d.addEventListener("change", () => setTimeout(fit, 60)); window.addEventListener("resize", fit); }} style={{ width: "100%", border: 0, minHeight: 600, display: "block" }} />;
}
