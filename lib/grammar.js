import snap from "../data/grammar-snap.json";

const TOKEN = process.env.NOTION_TOKEN;
const GR_UNITS = "437ef6b3672f8181933bfe0ebb7b0571";
const GR_SENTENCES = "437ef6b3672f81d79109e3dab9e585cb";
const GR_QUIZ = "437ef6b3672f81e0a6d2d2c6af634b22";
const GR_EXPRESSIONS = "437ef6b3672f81688f7ce6eb63beb6ef";

// 1일차: 처음 배포한 날
export const GRAMMAR_START = "2026-12-15";

export const todayKey = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Indianapolis" }).format(new Date());

function addDays(dateStr, n) {
  const d = new Date(dateStr + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function daysBetween(a, b) {
  const msA = new Date(a + "T12:00:00Z").getTime();
  const msB = new Date(b + "T12:00:00Z").getTime();
  return Math.round((msB - msA) / 86400000);
}

// ── Notion 헬퍼 ──────────────────────────────────────────────
const store = new Map();
function memo(key, ttlMs, fn) {
  const hit = store.get(key);
  if (hit && Date.now() - hit.at < ttlMs) return hit.p;
  const p = fn().catch((e) => { store.delete(key); throw e; });
  store.set(key, { at: Date.now(), p });
  return p;
}

async function nf(path, body) {
  if (!TOKEN) throw new Error("no NOTION_TOKEN");
  for (let i = 0; i < 6; i++) {
    const r = await fetch(`https://api.notion.com/v1${path}`, {
      method: body ? "POST" : "GET",
      headers: { Authorization: `Bearer ${TOKEN}`, "Notion-Version": "2022-06-28", "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
      next: { revalidate: 300 },
    });
    if (r.status === 429) {
      const wait = Number(r.headers.get("retry-after")) || 1.5 * (i + 1);
      await new Promise((x) => setTimeout(x, Math.min(wait, 8) * 1000));
      continue;
    }
    if (!r.ok) throw new Error(`Notion ${r.status} ${path}`);
    return r.json();
  }
  throw new Error("Notion rate limited");
}

const plain = (rt = []) => rt.map((t) => t.plain_text).join("");
const title = (pr) => { for (const k of Object.keys(pr)) if (pr[k].type === "title") return plain(pr[k].title); return ""; };
const ms = (pr, k) => (pr[k]?.multi_select || []).map((o) => o.name);
const rt = (pr, k) => plain(pr[k]?.rich_text || []);
const sel = (pr, k) => pr[k]?.select?.name || "";
const num = (pr, k) => pr[k]?.number ?? null;

async function queryAll(dbId, filter, sorts) {
  const out = [];
  let cursor;
  for (let i = 0; i < 20; i++) {
    const r = await nf(`/databases/${dbId}/query`, { filter, sorts, page_size: 100, ...(cursor ? { start_cursor: cursor } : {}) });
    out.push(...r.results);
    if (!r.has_more) break;
    cursor = r.next_cursor;
  }
  return out;
}

// ── 파서 ───────────────────────────────────────────────────
function parseUnit(p) {
  const pr = p.properties;
  return {
    Key: title(pr) === "" ? rt(pr, "Key") : (rt(pr, "Key") || title(pr)),
    Title: title(pr) || plain(pr["Title"]?.title || pr["제목"]?.title || []),
    Book: sel(pr, "Book"),
    UnitNo: num(pr, "UnitNo"),
    Category: sel(pr, "Category"),
    Track: ms(pr, "Track"),
    Order: num(pr, "Order"),
    SermonFreq: sel(pr, "SermonFreq"),
    Status: sel(pr, "Status"),
    PointKo: rt(pr, "PointKo"),
    PitfallKo: rt(pr, "PitfallKo"),
    AudioUrl: pr["AudioUrl"]?.url || "",
  };
}

function parseSentence(p) {
  const pr = p.properties;
  return {
    Key: title(pr) || rt(pr, "Key"),
    En: title(pr) || rt(pr, "En"),
    Ko: rt(pr, "Ko"),
    Source: sel(pr, "Source"),
    SourceRef: rt(pr, "SourceRef"),
    Unit: (pr["Unit"]?.relation || [])[0]?.id.replace(/-/g, "") || rt(pr, "Unit"),
    Priority: num(pr, "Priority") || 1,
    Words: num(pr, "Words"),
    Targets: rt(pr, "Targets"),
    Pattern: ms(pr, "Pattern"),
    SpokenNote: rt(pr, "SpokenNote"),
    AudioUrl: pr["AudioUrl"]?.url || "",
    Status: sel(pr, "Status"),
    Saegim: (pr["Saegim"]?.relation || []).map((r) => r.id.replace(/-/g, "")),
  };
}

function parseQuiz(p) {
  const pr = p.properties;
  return {
    Key: title(pr) || rt(pr, "Key"),
    Type: sel(pr, "Type"),
    Prompt: title(pr) || rt(pr, "Prompt"),
    Options: rt(pr, "Options"),
    Answer: rt(pr, "Answer"),
    ExplainKo: rt(pr, "ExplainKo"),
    Unit: (pr["Unit"]?.relation || [])[0]?.id.replace(/-/g, "") || rt(pr, "Unit"),
    Track: sel(pr, "Track"),
    Origin: rt(pr, "Origin"),
    Status: sel(pr, "Status"),
  };
}

function parseExpression(p) {
  const pr = p.properties;
  return {
    Expression: title(pr),
    Key: rt(pr, "Key"),
    Ko: rt(pr, "Ko"),
    Domain: sel(pr, "Domain"),
    Function: sel(pr, "Function"),
    Strength: sel(pr, "Strength"),
    Register: sel(pr, "Register"),
    Ladder: rt(pr, "Ladder"),
    NuanceKo: rt(pr, "NuanceKo"),
    Mistake: rt(pr, "Mistake"),
    Example: rt(pr, "Example"),
    Unit: (pr["Unit"]?.relation || []).map((r) => r.id.replace(/-/g, "")),
    Track: ms(pr, "Track"),
    Status: sel(pr, "Status"),
  };
}

// ── 공개 API ──────────────────────────────────────────────
const VERIFIED = { property: "Status", select: { equals: "verified" } };

// 노션 unit page ID → Key 맵 (relation 해석용)
const grUnitIdMap = () => memo("gr_unit_id_map", 300000, async () => {
  if (!TOKEN) return Object.fromEntries(snap.units.map((u) => [u._notionId || u.Key, u.Key]));
  try {
    const pages = await queryAll(GR_UNITS, null, null);
    const map = {};
    for (const p of pages) {
      const unit = parseUnit(p);
      map[p.id.replace(/-/g, "")] = unit.Key;
    }
    return map;
  } catch (e) {
    console.error("grUnitIdMap", e.message);
    return {};
  }
});

function resolveUnitId(id, idMap) {
  return idMap[id] || id;
}

export const grUnits = () => memo("gr_units", 300000, async () => {
  if (!TOKEN) return snap.units.filter((u) => u.Status === "verified");
  try {
    const pages = await queryAll(GR_UNITS, VERIFIED, [{ property: "Order", direction: "ascending" }]);
    const result = pages.map(parseUnit).filter((u) => u.Status === "verified");
    return result.length ? result : snap.units.filter((u) => u.Status === "verified");
  } catch (e) {
    console.error("grUnits", e.message);
    return snap.units.filter((u) => u.Status === "verified");
  }
});

export const grSentences = () => memo("gr_sentences", 300000, async () => {
  if (!TOKEN) return snap.sentences.filter((s) => s.Status === "verified");
  try {
    const [pages, idMap] = await Promise.all([
      queryAll(GR_SENTENCES, VERIFIED, [{ property: "Priority", direction: "descending" }]),
      grUnitIdMap(),
    ]);
    const result = pages.map(parseSentence).filter((s) => s.Status === "verified")
      .map((s) => ({ ...s, Unit: resolveUnitId(s.Unit, idMap) }));
    return result.length ? result : snap.sentences.filter((s) => s.Status === "verified");
  } catch (e) {
    console.error("grSentences", e.message);
    return snap.sentences.filter((s) => s.Status === "verified");
  }
});

export const grQuiz = () => memo("gr_quiz", 300000, async () => {
  if (!TOKEN) return snap.quiz.filter((q) => q.Status === "verified");
  try {
    const [pages, idMap] = await Promise.all([queryAll(GR_QUIZ, VERIFIED, null), grUnitIdMap()]);
    const result = pages.map(parseQuiz).filter((q) => q.Status === "verified")
      .map((q) => ({ ...q, Unit: resolveUnitId(q.Unit, idMap) }));
    return result.length ? result : snap.quiz.filter((q) => q.Status === "verified");
  } catch (e) {
    console.error("grQuiz", e.message);
    return snap.quiz.filter((q) => q.Status === "verified");
  }
});

export const grExpressions = () => memo("gr_expressions", 300000, async () => {
  if (!TOKEN) return snap.expressions.filter((e) => e.Status === "verified");
  try {
    const [pages, idMap] = await Promise.all([queryAll(GR_EXPRESSIONS, VERIFIED, null), grUnitIdMap()]);
    const result = pages.map(parseExpression).filter((e) => e.Status === "verified")
      .map((e) => ({ ...e, Unit: e.Unit.map((id) => resolveUnitId(id, idMap)) }));
    return result.length ? result : snap.expressions.filter((e) => e.Status === "verified");
  } catch (e) {
    console.error("grExpressions", e.message);
    return snap.expressions.filter((e) => e.Status === "verified");
  }
});

// ── 날짜 → 유닛 ──────────────────────────────────────────
export async function unitForDate(date, track = "Pastor") {
  const all = await grUnits();
  const units = all
    .filter((u) => u.Track.includes(track))
    .sort((a, b) => (a.Order || 0) - (b.Order || 0));
  if (!units.length) return null;
  const diff = daysBetween(GRAMMAR_START, date);
  if (diff < 0) return null;
  return units[diff % units.length];
}

// 단위 key → 유닛
export async function unitByKey(key) {
  const all = await grUnits();
  return all.find((u) => u.Key === key) || null;
}

// 유닛 key → 문장 목록 (Source 순서: Murphy → MySermon → NKJV → Keller)
const SRC_ORDER = { Murphy: 0, MySermon: 1, NKJV: 2, Keller: 3 };
export async function sentencesForUnit(unitKey) {
  const all = await grSentences();
  return all
    .filter((s) => s.Unit === unitKey)
    .sort((a, b) => (SRC_ORDER[a.Source] ?? 9) - (SRC_ORDER[b.Source] ?? 9) || (b.Priority - a.Priority));
}

// 유닛 key → 퀴즈
export async function quizForUnit(unitKey) {
  const all = await grQuiz();
  return all.filter((q) => q.Unit === unitKey);
}

// 유닛 key → 연관 표현 카드
export async function expressionsForUnit(unitKey) {
  const all = await grExpressions();
  return all.filter((e) => Array.isArray(e.Unit) ? e.Unit.includes(unitKey) : e.Unit === unitKey);
}

// 오늘 날짜에 대한 ±3일 주간 범위
export function weekRange(centerDate) {
  return Array.from({ length: 7 }, (_, i) => addDays(centerDate, i - 3));
}

// 그달의 1일~말일 범위
export function monthDates(year, month) {
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return Array.from({ length: days }, (_, i) => `${year}-${String(month).padStart(2,"0")}-${String(i+1).padStart(2,"0")}`);
}

// 날짜 → 이전/다음 날 (Pastor 트랙 기준)
export async function grammarNeighbors(date) {
  const prev = addDays(date, -1);
  const next = addDays(date, 1);
  return { prev, next };
}
