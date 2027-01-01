import krv from "../data/krv.json";

// 오늘의 가정예배: data/family/ 안의 달별 파일을 모두 모은다(형식은 그 폴더의 README)
const files = require.context("../data/family", false, /^\.\/\d{4}-\d{2}\.json$/);

// "마태복음 6:25-26" / "시편 23:1-3, 6" → [{ n, t }]  (한 장 안에서만. 장을 넘는 본문은 "6:33-7:2" 꼴)
export function krvVerses(ref = "") {
  const m = ref.trim().match(/^(\S+)\s+(.+)$/);
  if (!m) return [];
  const book = krv[m[1] === "시" ? "시편" : m[1]];
  if (!book) return [];
  const out = [];
  let ch = null;
  for (const part of m[2].replace(/\s*(장)\s*/g, ":").replace(/절/g, "").split(",")) {
    const p = part.trim().match(/^(?:(\d+):)?(\d+)(?:\s*[-–~]\s*(?:(\d+):)?(\d+))?$/);
    if (!p) return [];
    ch = p[1] || ch;
    if (!ch) return [];
    const endCh = p[3] || ch;
    for (let c = Number(ch); c <= Number(endCh); c++) {
      const vs = book[String(c)] || [];
      const from = c === Number(ch) ? Number(p[2]) : 1;
      const to = c === Number(endCh) ? Number(p[4] || p[2]) : vs.length;
      for (let v = from; v <= to; v++) if (vs[v - 1]) out.push({ n: v, t: vs[v - 1] });
    }
    ch = endCh;
  }
  return out;
}

const pair = (x) => ({ ko: (x?.ko || "").trim(), en: (x?.en || "").trim() });
// 절별 본문. 파일에 절이 나뉘어 있으면 그대로, 우리말이 아예 없으면 개역개정에서 장절대로 채운다
const versesOf = (p, ref, text) => {
  const vs = (l) => (p?.verses || []).filter((v) => v[l]).map((v) => ({ n: v.verse, t: v[l].trim() }));
  const ko = vs("ko");
  return { ko: ko.length || text.ko ? ko : krvVerses(ref.ko), en: vs("en") };
};
export function familyDays() {
  return files.keys().flatMap((k) => files(k).days || []).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d.date || "")).map((d) => {
    const ref = pair(d.passage?.ref), text = pair(d.passage?.text);
    return {
      date: d.date, title: pair(d.title), reading: pair(d.reading), ref, text,
      verses: versesOf(d.passage, ref, text),
      questions: (d.questions || []).map(pair), prayer: pair(d.prayer?.text), source: pair(d.prayer?.source),
    };
  }).sort((a, b) => a.date.localeCompare(b.date));
}
export const churchToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Indiana/Indianapolis" }).format(new Date());
// 첫 화면 카드: 오늘 것. 첫 자료가 시작되기 전이면 첫날 것을 보여 준다
export const familyToday = () => { const t = churchToday(), all = familyDays(); return all.find((d) => d.date === t) || (all[0] && t < all[0].date ? all[0] : null); };
