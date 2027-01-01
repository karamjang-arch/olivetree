import { parsePassage } from "./scripture";
import { COLUMN_HIDE_SERIES } from "./church";
import honeyIndex from "../data/honey-index.json";
import sermons from "../data/sermons.json";
import audio from "../data/audio.json";
import { notionPosters, notionEvents, notionEventPost, notionEventMeta, notionFirstImage, notionLead } from "./notion";
import { applyOpen } from "./apply";
import { hasNotion, notionSermonMetaAll, notionSermonDetail, notionSermonById, notionHoneyMeta, notionD6Card, notionD6Detail, notionD6All, notionBlogAll, notionBlogPost, notionCardToggle, notionMemo } from "./notion";
import d6snap from "../data/d6.json";
import { refOrder, normRef } from "./bible";
import { catOf } from "./cats";
import { slugOf } from "./blog";

const BASE = "https://karamjang-arch.github.io/honeybible/days";

// 오늘 날짜 (West Lafayette 기준)
function addDays(k, n) { const d = new Date(k + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
// 상세 화면 공통: 노션이 「없다」(400·404)고 할 때만 없는 페이지로 처리한다.
// 일시 오류(속도 제한·502 등)는 던져서 화면 재생성을 중단시키고, 404 화면이 하루 동안 보관되지 않게 한다.
// 빌드 중에는 배포가 막히지 않도록 그냥 넘어간다.
export function missingOrThrow(e, where) {
  console.error(where, e?.message);
  if (/Notion 40[04] /.test(e?.message || "") || process.env.NEXT_PHASE === "phase-production-build") return null;
  throw e;
}

export function todayKey() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Indianapolis" }).format(new Date());
}

export async function getHoneyDay(date) {
  try {
    const r = await fetch(`${BASE}/${date}.json`, { next: { revalidate: 21600 } });
    if (!r.ok) return null;
    return await r.json();
  } catch {
    return null;
  }
}

export function honeyDates() {
  return honeyIndex.days.map((d) => d.date).sort();
}

// 통독 날짜 목록: 꿀보다성경 사이트의 index.json을 읽고(한 시간 캐시), 못 읽으면 저장본을 쓴다
export async function honeyIndexLive() {
  try {
    const r = await fetch(`${BASE}/index.json`, { next: { revalidate: 21600 } });
    if (r.ok) { const j = await r.json(); if (j?.days?.length) return j.days; }
  } catch {}
  return honeyIndex.days;
}
export async function honeyDatesLive() {
  return (await honeyIndexLive()).map((d) => d.date).sort();
}

export async function honeyNeighbors(date) {
  const all = await honeyDatesLive();
  const i = all.indexOf(date);
  return { prev: i > 0 ? all[i - 1] : null, next: i >= 0 && i < all.length - 1 ? all[i + 1] : null };
}

async function honeyMeta(date) {
  if (!hasNotion()) return null;
  try { return await notionHoneyMeta(date); } catch (e) { console.error("honeyMeta", e.message); return null; }
}

export async function honeyAudio(date) {
  const m = await honeyMeta(date);
  return m?.audio || audio[date] || null;
}

// 오늘의 암송 카드: 새김D6 연결 카드 + (D6에 없는) 꿀성경 JSON 암송, 구약 → 신약 순
export async function honeyMemoryCards(date, memory, passage = "") {
  const m = await honeyMeta(date);
  let cards = [];
  if (m?.d6?.length) {
    cards = (await Promise.all(m.d6.map(async (id) => {
      try { return await notionD6Card(id); } catch (e) { console.error("d6card", e.message); return null; }
    }))).filter(Boolean);
  } else {
    cards = (d6snap.byDate[date] || []).map((id) => d6snap.cards[id]).filter(Boolean);
  }
  // 노션에서 손으로 연결하지 않았어도, 그날 읽는 장에 들어 있는 새김D6 구절은 모두 카드로 보여 준다
  const chs = new Set(parsePassage(passage).map((x) => `${x.book} ${x.chapter}`));
  if (chs.size) {
    const have = new Set(cards.map((c) => c.id).filter(Boolean));
    for (const c of await d6List()) {
      const k = refKey(c.ref);
      if (k && chs.has(`${k.book} ${k.ch}`) && !have.has(c.id)) { cards.push({ id: c.id, ref: c.ref, text: c.text }); have.add(c.id); }
    }
  }
  // 퀴즈 데이터(honeybible)의 「오늘의 암송」은 쓰지 않는다: 새김D6 구절만 카드로 보여 준다
  return cards.sort((a, b) => refOrder(a.ref) - refOrder(b.ref));
}
// "사도행전 17:27-28" → { book, ch, v, v2 }
function refKey(ref = "") {
  const m = normRef(ref).match(/^(\S+)\s+(\d+):(\d+)(?:\s*[-–~]\s*(\d+))?/);
  return m ? { book: m[1], ch: Number(m[2]), v: Number(m[3]), v2: Number(m[4] || m[3]) } : null;
}

// 설교에 연결된 새김D6 카드(상세로 이어짐)
export async function sermonD6Cards(ids = []) {
  if (!ids?.length || !hasNotion()) return [];
  const cards = (await Promise.all(ids.map(async (id) => { try { return await notionD6Card(id); } catch { return null; } }))).filter(Boolean);
  return cards.sort((a, b) => refOrder(a.ref) - refOrder(b.ref));
}
export async function getD6(id) {
  if (hasNotion()) {
    try { return await notionD6Detail(id); } catch (e) { if (!d6snap.details[id]) missingOrThrow(e, "getD6"); }
  }
  return d6snap.details[id] || null;
}

// 설교 메타(제목·날짜 등) 전체. 영상·요약은 포함하지 않는다.
export async function sermonMeta() {
  if (hasNotion()) {
    try { return await notionSermonMetaAll(); } catch (e) { console.error("sermonMeta", e.message); }
  }
  return [...sermons].sort((a, b) => b.date.localeCompare(a.date));
}

async function detail(m) {
  if (m.video !== undefined) return m;
  try { return await notionSermonDetail(m); } catch (e) { console.error("sermonDetail", e.message); return m; }
}

export async function sermonsOn(date) {
  const metas = (await sermonMeta()).filter((s) => s.date === date);
  return Promise.all(metas.map(detail));
}

// 최근 설교 n건은 영상·요약까지, 나머지는 제목만
export async function sermonList(n = 12) {
  const metas = await sermonMeta();
  const head = await Promise.all(metas.slice(0, n).map(detail));
  return [...head, ...metas.slice(n)];
}

export async function getSermon(id) {
  const snap = sermons.find((s) => s.id === id);
  if (hasNotion()) {
    try { return await notionSermonById(id); } catch (e) { if (!snap) missingOrThrow(e, "getSermon"); }
  }
  return snap || null;
}

export async function calendarEvents() {
  const ev = {};
  for (const d of await honeyDatesLive()) (ev[d] ||= []).push("honey");
  for (const s of await sermonMeta()) (ev[s.date] ||= []).push(catOf(s.kind));
  return ev;
}

export function fmtDate(date) {
  const [y, m, d] = date.split("-").map(Number);
  const w = ["일", "월", "화", "수", "목", "금", "토"][new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${m}월 ${d}일 ${w}요일`;
}

// 설교 탭 상단 두 창: 가장 가까운 새벽설교 / 주일설교 (오늘 이전)
export async function sermonFeatured() {
  const t = todayKey();
  const metas = (await sermonMeta()).filter((s) => s.date <= t);
  const pick = (kind) => metas.find((s) => s.kind === kind) || null;
  const [dawn, sunday] = [pick("새벽설교"), pick("주일설교")];
  return {
    dawn: dawn ? await detail(dawn) : null,
    sunday: sunday ? await detail(sunday) : null,
  };
}

// 달력 링크: 그날 설교가 하나면 설교 페이지로, 여럿이면 그날 화면으로
export async function sermonCalendarLinks() {
  const by = {};
  for (const s of await sermonMeta()) (by[s.date] ||= []).push(s);
  const links = {};
  for (const [d, arr] of Object.entries(by)) links[d] = arr.length === 1 ? `/sermon/${arr[0].id}` : `/d/${d}`;
  return links;
}

export async function honeyCalendarLinks() {
  return Object.fromEntries((await honeyDatesLive()).map((d) => [d, `/honey/${d}`]));
}

// 암송 탭: 새김D6 전체 (성경 순서)
export async function d6List() {
  let list = [];
  if (hasNotion()) {
    try { list = await notionD6All(); } catch (e) { console.error("d6list", e.message); }
  }
  if (!list.length) list = Object.values(d6snap.cards || {});
  return list.sort((a, b) => refOrder(a.ref) - refOrder(b.ref));
}

// 블로그 글 (공개된 것만, 최신순)
export async function blogList() {
  if (!hasNotion()) return [];
  // 글이 가리키는 날짜(쓴 날, 없으면 올린 날) 기준 최신순
  try { return (await notionBlogAll()).map((x) => ({ ...x, slug: slugOf(x.cat) })).sort((a, b) => b.created.localeCompare(a.created) || b.posted.localeCompare(a.posted)); }
  catch (e) { console.error("bloglist", e.message); return []; }
}
export async function getBlogPost(id) {
  if (!hasNotion()) return null;
  try { const p = await notionBlogPost(id); return p ? { ...p, slug: slugOf(p.cat) } : null; }
  catch (e) { return missingOrThrow(e, "blogpost"); }
}
// 달력: 쓴 날은 속이 찬 점, 지정한 날은 빈 점
export function blogEvents(list) {
  const ev = {};
  for (const x of list) {
    (ev[x.created] ||= []).push(x.slug);
    if (x.pinned && x.pinned !== x.created) (ev[x.pinned] ||= []).push(x.slug + "~");
  }
  return ev;
}
export function blogLinks(list) {
  const l = {};
  for (const x of list) {
    l[x.created] ||= `/blog/p/${x.id}`;
    if (x.pinned) l[x.pinned] ||= `/blog/p/${x.id}`;
  }
  return l;
}

// 카드뉴스가 있는 글: 글마다 본문 블록을 읽어 「카드뉴스」 토글을 찾는다(4개씩 나눠 읽음)
export async function cardDecks() {
  if (!hasNotion()) return [];
  return notionMemo("cardDecks", 600000, cardDecksRaw);
}
async function cardDecksRaw() {
  const { cardsFromBlocks, isCardToggle } = await import("./cards");
  const posts = await blogList();
  const out = [];
  for (let i = 0; i < posts.length; i += 8) {
    const got = await Promise.all(posts.slice(i, i + 8).map(async (x) => {
      try { const tg = await notionCardToggle(x.id, isCardToggle); const c = tg ? cardsFromBlocks([tg]) : []; return c.length ? { id: x.id, count: c.length, cover: c[0].img || null } : null; }
      catch { return null; }
    }));
    out.push(...got.filter(Boolean));
  }
  return out;
}

// 인투 라이프: 오늘(인디애나 시각) 이전 가장 최근 주일설교 중 나눔 질문이 있는 것
export async function intoLifeList() {
  const t = todayKey();
  return (await sermonMeta()).filter((s) => s.kind === "주일설교" && s.date <= t);
}
export async function intoLifeCurrent() {
  const list = await intoLifeList();
  for (const m of list.slice(0, 3)) {
    const d = await getSermon(m.id);
    if (d?.questions?.length) return d;
  }
  return list[0] ? getSermon(list[0].id) : null;
}

// 교회 홈페이지 칼럼: 노션에서 「교회 홈페이지」를 체크한 글만
export async function churchColumns() {
  return (await blogList()).filter((x) => x.church && x.slug !== "family" && !COLUMN_HIDE_SERIES.includes(x.series));
}
// 첫 화면 행사 포스터: 포스터가 있는 행사 중 앞으로 3주 안(진행 중 포함), 또는 「홈페이지 포스터」 체크된 것. 끝나면 자동으로 내려감
export async function upcomingPosters() {
  if (!hasNotion()) return [];
  const t = todayKey(), limit = addDays(t, 21);
  try {
    const all = await notionEvents(addDays(t, -30));
    const cand = all.filter((e) => e.end >= t && (e.home || e.start <= limit));
    // 세로 포스터(「포스터」 칸이나 본문 첫 그림)가 없고 커버만 있으면 가로 카드로 보여 준다
    const out = await Promise.all(cand.map(async (e) => {
      if (e.poster || (await notionFirstImage(e.id).catch(() => null))) return e;
      return e.cover ? { ...e, wide: true, lead: await notionLead(e.id).catch(() => []) } : null;
    }));
    return out.filter(Boolean);
  } catch (e) { console.error("posters", e.message); return []; }
}
// 통합 달력: 교회 일정 · 행사 · 설교 · 꿀성경
// 특별예배 짝짓기: 같은 날의 예배 행사(안내·포스터)와 「특별설교」(영상·요약)를 서로 잇는다. 부서 예배는 뺀다
const isWorship = (e) => /예배/.test(e.title) && !/작은불꽃|실로암|코너스톤|Cornerstone/i.test(e.title);
const worshipName = (t) => t.replace(/^[\d\s–-]+/, "").replace(/\s*예배\s*$/, ""); // 「26-27 송구영신예배」 → 「송구영신」
export async function worshipSermon(e) {
  if (!isWorship(e)) return null;
  return (await sermonMeta()).find((s) => s.kind === "특별설교" && s.date >= e.start && s.date <= e.end) || null;
}
export async function sermonWorship(s) {
  if (s.kind !== "특별설교" || !hasNotion()) return null;
  try { return (await notionEvents(addDays(s.date, -3))).find((e) => isWorship(e) && e.start <= s.date && s.date <= e.end) || null; }
  catch (e) { console.error("sermonWorship", e.message); return null; }
}
export async function churchCalendar() {
  const t = todayKey();
  const items = [];
  const worship = [];
  try {
    for (const e of await notionEvents(addDays(t, -150))) {
      if (isWorship(e)) worship.push(e);
      items.push({ date: e.start, end: e.end, type: e.news ? "event" : "schedule", title: applyOpen(e, t) ? `${e.title} · 신청 중` : e.title, href: e.news || e.poster ? `/events/${e.id}` : null });
    }
  } catch (e) { console.error("cal events", e.message); }
  for (const m of await sermonMeta()) {
    if (m.date < addDays(t, -150)) continue;
    const w = m.kind === "특별설교" && worship.find((e) => e.start <= m.date && m.date <= e.end);
    items.push({ date: m.date, end: m.date, label: w ? `${worshipName(w.title)} 설교` : m.kind, type: m.kind === "새벽설교" ? "dawn" : "sermon", title: (m.title || "").replace(/\s*\\?\|\s*/g, " | "), href: `/sermon/${m.id}` });
  }
  for (const d of await honeyIndexLive()) {
    if (d.date < addDays(t, -150)) continue;
    items.push({ date: d.date, end: d.date, type: "honey", title: d.passage || "꿀보다성경", href: `/honey/${d.date}` });
  }
  return { items, today: t };
}
// 첫 화면 「최근 칼럼」: 질문 · 세미나 · 책에서 하나씩
export async function columnPicks() {
  const cols = await churchColumns();
  const q = cols.find((x) => x.series === "질문 뒤의 질문" && !x.tags.includes("질문 지도") && !/시작하며/.test(x.title));
  const sem = cols.find((x) => x.slug === "notes" || (x.slug === "lecture" && x.series !== "질문 뒤의 질문"));
  let book = cols.find((x) => x.slug === "book");
  if (!book) {
    const { libAll } = await import("./library");
    const all = (await libAll()).filter((b) => b.kind !== "우리가 쓴 책");
    const b = [...all].sort((a, c) => (c.noted || "").localeCompare(a.noted || ""))[0];
    if (b) book = { id: b.id, title: b.title, summary: b.line || b.author, lib: true };
  }
  return [
    q && { label: "질문 뒤의 질문", ...q, series: "" },
    sem && { label: "세미나", ...sem },
    book && { label: "책", ...book },
  ].filter(Boolean);
}

// 행사 갤러리: 이번 달 행사 + 앞으로 2주 안 행사(지나간 것 제외). 비면 최근 지난 행사 3개
export async function eventsNow() {
  const t = todayKey(), month = t.slice(0, 7), limit = addDays(t, 14);
  if (!hasNotion()) return { now: [], recent: [], today: t };
  try {
    const all = await notionEvents(addDays(t, -60));
    const now = all.filter((e) => e.start.slice(0, 7) === month || (e.end >= t && e.start <= limit));
    const recent = now.length >= 3 ? [] : all.filter((e) => e.end < t && !now.includes(e)).slice(-3).reverse();
    return { now, recent, today: t };
  } catch (e) { console.error("events", e.message); return { now: [], recent: [], today: t }; }
}
export async function eventMeta(id) {
  if (!hasNotion() || !/^[0-9a-f-]{32,36}$/.test(id)) return null;
  try { return await notionEventMeta(id); } catch { return null; }
}
export async function eventGet(id) {
  if (!hasNotion()) return null;
  try { return await notionEventPost(id); } catch (e) { return missingOrThrow(e, "eventGet"); }
}

// 행사 갤러리 지난 행사 전체(교회소식게시), 최신순
export async function eventsArchive() {
  if (!hasNotion()) return [];
  try { return (await notionEvents("2024-01-01")).filter((e) => e.news && e.end < todayKey()).reverse(); }
  catch (e) { console.error("archive", e.message); return []; }
}
