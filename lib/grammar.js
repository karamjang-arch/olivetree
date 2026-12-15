const TOKEN = process.env.NOTION_TOKEN;
const GR_UNITS = "437ef6b3672f8181933bfe0ebb7b0571";
const GR_SENTENCES = "437ef6b3672f81d79109e3dab9e585cb";
const GR_QUIZ = "437ef6b3672f81e0a6d2d2c6af634b22";
const GR_EXPRESSIONS = "437ef6b3672f81688f7ce6eb63beb6ef";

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

async function nf(path, body, revalidate = 300) {
  if (!TOKEN) throw new Error("no NOTION_TOKEN");
  for (let i = 0; i < 6; i++) {
    const r = await fetch(`https://api.notion.com/v1${path}`, {
      method: body ? "POST" : "GET",
      headers: { Authorization: `Bearer ${TOKEN}`, "Notion-Version": "2022-06-28", "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
      next: { revalidate },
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
const titleOf = (pr) => { for (const k of Object.keys(pr)) if (pr[k].type === "title") return plain(pr[k].title); return ""; };
const rt = (pr, k) => plain(pr[k]?.rich_text || []);
const sel = (pr, k) => pr[k]?.select?.name || "";
const ms = (pr, k) => (pr[k]?.multi_select || []).map((o) => o.name);
const num = (pr, k) => pr[k]?.number ?? null;

async function queryAll(dbId, filter, sorts, revalidate = 300) {
  const out = [];
  let cursor;
  for (let i = 0; i < 20; i++) {
    const r = await nf(`/databases/${dbId}/query`, {
      ...(filter ? { filter } : {}),
      ...(sorts ? { sorts } : {}),
      page_size: 100,
      ...(cursor ? { start_cursor: cursor } : {}),
    }, revalidate);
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
    _id: p.id.replace(/-/g, ""),
    _pid: p.id,
    Key: rt(pr, "Key") || titleOf(pr),
    Title: titleOf(pr),
    Book: sel(pr, "Book"),
    UnitNo: num(pr, "UnitNo"),
    Category: sel(pr, "Category"),
    Track: ms(pr, "Track"),
    Order: num(pr, "Order"),
    SermonFreq: sel(pr, "SermonFreq"),
    Status: sel(pr, "Status"),
    PointKo: rt(pr, "PointKo"),
    PitfallKo: rt(pr, "PitfallKo"),
    PronKo: rt(pr, "PronKo"),
    VideoQuery: rt(pr, "VideoQuery"),
    AudioUrl: pr["AudioUrl"]?.url || "",
  };
}

function parseSentence(p, idMap) {
  const pr = p.properties;
  const rawUnit = (pr["Unit"]?.relation || [])[0]?.id.replace(/-/g, "") || "";
  return {
    Key: titleOf(pr) || rt(pr, "Key"),
    En: titleOf(pr),
    Ko: rt(pr, "Ko"),
    Source: sel(pr, "Source"),
    SourceRef: rt(pr, "SourceRef"),
    Unit: idMap[rawUnit] || rawUnit,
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

function parseQuiz(p, idMap) {
  const pr = p.properties;
  const rawUnit = (pr["Unit"]?.relation || [])[0]?.id.replace(/-/g, "") || "";
  return {
    Key: titleOf(pr) || rt(pr, "Key"),
    Type: sel(pr, "Type"),
    Prompt: titleOf(pr) || rt(pr, "Prompt"),
    Options: rt(pr, "Options"),
    Answer: rt(pr, "Answer"),
    ExplainKo: rt(pr, "ExplainKo"),
    Unit: idMap[rawUnit] || rawUnit,
    Track: sel(pr, "Track"),
    Origin: rt(pr, "Origin"),
    Status: sel(pr, "Status"),
  };
}

function parseExpression(p, idMap) {
  const pr = p.properties;
  return {
    Expression: titleOf(pr),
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
    Unit: (pr["Unit"]?.relation || []).map((r) => idMap[r.id.replace(/-/g, "")] || r.id.replace(/-/g, "")),
    Track: ms(pr, "Track"),
    Status: sel(pr, "Status"),
  };
}

// ── 공개 API ──────────────────────────────────────────────
const VERIFIED = { property: "Status", select: { equals: "verified" } };

export const grUnits = () => memo("gr_units", 3600000, async () => {
  if (!TOKEN) return [];
  try {
    const pages = await queryAll(GR_UNITS, VERIFIED, [{ property: "Order", direction: "ascending" }], 3600);
    return pages.map(parseUnit).filter((u) => u.Status === "verified");
  } catch (e) {
    console.error("grUnits", e.message);
    return [];
  }
});

// 노션 unit page ID → Key 맵
const grUnitIdMap = () => memo("gr_unit_id_map", 3600000, async () => {
  if (!TOKEN) return {};
  try {
    const pages = await queryAll(GR_UNITS, null, null, 3600);
    const map = {};
    for (const p of pages) {
      const u = parseUnit(p);
      map[u._id] = u.Key;
    }
    return map;
  } catch (e) {
    console.error("grUnitIdMap", e.message);
    return {};
  }
});

export const grSentences = () => memo("gr_sentences", 3600000, async () => {
  if (!TOKEN) return [];
  try {
    const [pages, idMap] = await Promise.all([
      queryAll(GR_SENTENCES, VERIFIED, [{ property: "Priority", direction: "descending" }], 3600),
      grUnitIdMap(),
    ]);
    return pages.map((p) => parseSentence(p, idMap)).filter((s) => s.Status === "verified");
  } catch (e) {
    console.error("grSentences", e.message);
    return [];
  }
});

export const grQuiz = () => memo("gr_quiz", 3600000, async () => {
  if (!TOKEN) return [];
  try {
    const [pages, idMap] = await Promise.all([queryAll(GR_QUIZ, VERIFIED, null, 3600), grUnitIdMap()]);
    return pages.map((p) => parseQuiz(p, idMap)).filter((q) => q.Status === "verified");
  } catch (e) {
    console.error("grQuiz", e.message);
    return [];
  }
});

export const grExpressions = () => memo("gr_expressions", 3600000, async () => {
  if (!TOKEN) return [];
  try {
    const [pages, idMap] = await Promise.all([queryAll(GR_EXPRESSIONS, VERIFIED, null, 3600), grUnitIdMap()]);
    return pages.map((p) => parseExpression(p, idMap)).filter((e) => e.Status === "verified");
  } catch (e) {
    console.error("grExpressions", e.message);
    return [];
  }
});

// ── 유닛별 직접 조회 (1시간 캐시, 전체 DB 스캔 없음) ───────────
export const sentencesForUnitDirect = (unitPid) => memo(`gr_sent_${unitPid}`, 3600000, async () => {
  if (!TOKEN) return [];
  try {
    const filter = { and: [VERIFIED, { property: "Unit", relation: { contains: unitPid } }] };
    const [pages, idMap] = await Promise.all([
      queryAll(GR_SENTENCES, filter, [{ property: "Priority", direction: "descending" }], 3600),
      grUnitIdMap(),
    ]);
    return pages.map((p) => parseSentence(p, idMap)).filter((s) => s.Status === "verified");
  } catch (e) {
    console.error("sentencesForUnitDirect", e.message);
    return [];
  }
});

export const quizForUnitDirect = (unitPid) => memo(`gr_quiz_${unitPid}`, 3600000, async () => {
  if (!TOKEN) return [];
  try {
    const filter = { and: [VERIFIED, { property: "Unit", relation: { contains: unitPid } }] };
    const [pages, idMap] = await Promise.all([
      queryAll(GR_QUIZ, filter, null, 3600),
      grUnitIdMap(),
    ]);
    return pages.map((p) => parseQuiz(p, idMap)).filter((q) => q.Status === "verified");
  } catch (e) {
    console.error("quizForUnitDirect", e.message);
    return [];
  }
});

export const expressionsForUnitDirect = (unitPid) => memo(`gr_expr_${unitPid}`, 3600000, async () => {
  if (!TOKEN) return [];
  try {
    const filter = { and: [VERIFIED, { property: "Unit", relation: { contains: unitPid } }] };
    const [pages, idMap] = await Promise.all([
      queryAll(GR_EXPRESSIONS, filter, null, 3600),
      grUnitIdMap(),
    ]);
    return pages.map((p) => parseExpression(p, idMap)).filter((e) => e.Status === "verified");
  } catch (e) {
    console.error("expressionsForUnitDirect", e.message);
    return [];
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

export async function unitByKey(key) {
  const all = await grUnits();
  return all.find((u) => u.Key === key) || null;
}

const SRC_ORDER = { Murphy: 0, MySermon: 1, NKJV: 2, Keller: 3 };
export async function sentencesForUnit(unitKey) {
  const all = await grSentences();
  return all
    .filter((s) => s.Unit === unitKey)
    .sort((a, b) => (SRC_ORDER[a.Source] ?? 9) - (SRC_ORDER[b.Source] ?? 9) || b.Priority - a.Priority);
}

export async function quizForUnit(unitKey) {
  const all = await grQuiz();
  return all.filter((q) => q.Unit === unitKey);
}

export async function expressionsForUnit(unitKey) {
  const all = await grExpressions();
  return all.filter((e) => Array.isArray(e.Unit) ? e.Unit.includes(unitKey) : e.Unit === unitKey);
}

export function weekRange(centerDate) {
  return Array.from({ length: 7 }, (_, i) => addDays(centerDate, i - 3));
}

export function monthDates(year, month) {
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return Array.from({ length: days }, (_, i) => `${year}-${String(month).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`);
}

export async function grammarNeighbors(date) {
  return { prev: addDays(date, -1), next: addDays(date, 1) };
}
