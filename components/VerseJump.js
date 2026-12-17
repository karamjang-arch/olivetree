"use client";
// 새김D6 상세가 없는 암송 카드: 누르면 같은 화면의 「오늘의 본문」에서 그 장을 펼치고 구절로 이동해 잠시 밝혀 준다.
export default function VerseJump({ refText, className, children }) {
  const go = (e) => {
    e.preventDefault();
    const m = String(refText).match(/^(\S+)\s+(\d+):(\d+)(?:\s*[-–~]\s*(\d+))?/);
    if (!m) return;
    const [, book, ch, v, v2] = m;
    const box = document.getElementById(`ch-${book}-${ch}`);
    if (box) box.open = true;
    const first = document.getElementById(`v-${book}-${ch}-${v}`);
    const target = first || box;
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    for (let i = Number(v); i <= Number(v2 || v); i++) {
      const el = document.getElementById(`v-${book}-${ch}-${i}`);
      if (el) { el.classList.add("vhl"); setTimeout(() => el.classList.remove("vhl"), 3000); }
    }
  };
  return <a href={`#ch-${refText}`} onClick={go} className={className}>{children}</a>;
}
