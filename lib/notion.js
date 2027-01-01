// Notion 읽기 전용 연결. NOTION_TOKEN이 없거나 오류가 나면 null을 돌려주고, 호출한 쪽에서 내장 데이터로 대체한다.
const TOKEN = process.env.NOTION_TOKEN;
const SERMON_DB = "16fef6b3-672f-801a-af51-cf6b04f0f10a";
const HONEY_DB = "528e438a-6ad7-4594-bcf6-4d917e04ab6c";
export const PREACHER = "장가람 목사"; // 개인 홈페이지에는 이 설교자의 설교만 보인다

export const hasNotion = () => Boolean(TOKEN);

// 같은 서버 안에서 동시에 같은 목록을 부르면 한 번만 읽어 함께 쓴다(노션 요청 제한 방지)
const memoStore = new Map();
function memo(key, ttlMs, fn) {
  const hit = memoStore.get(key);
  if (hit && Date.now() - hit.at < ttlMs) return hit.p;
  const p = fn().catch((e) => { memoStore.delete(key); throw e; });
  memoStore.set(key, { at: Date.now(), p });
  return p;
}

// 자린고비: 노션 응답은 하루 보관(사이트는 매일 새벽·자정 예약 갱신). 서명 파일 주소를 다루는 곳만 짧게 넘긴다.
async function nf(path, body, rev = 86400, ver = "") {
  for (let attempt = 0; attempt < 6; attempt++) {
    const r = await fetch(`https://api.notion.com/v1${path}`, {
      method: body ? "POST" : "GET",
      // X-Rev: 같은 주소라도 보관 기간이 다르면 따로 보관되게 한다(서명 파일 주소가 하루짜리 보관본에 묻히지 않도록)
      headers: { Authorization: `Bearer ${TOKEN}`, "Notion-Version": "2022-06-28", "Content-Type": "application/json", "X-Rev": `${rev}${ver}` },
      body: body ? JSON.stringify(body) : undefined,
      next: { revalidate: rev },
    });
    if (r.status === 429) {
      const wait = Number(r.headers.get("retry-after")) || 1.5 * (attempt + 1);
      await new Promise((x) => setTimeout(x, Math.min(wait, 8) * 1000));
      continue;
    }
    if (!r.ok) throw new Error(`Notion ${r.status} ${path}`);
    return r.json();
  }
  throw new Error("Notion rate limited");
}

const plain = (rt = []) => rt.map((t) => t.plain_text).join("");

// 블록 목록 → 텍스트 줄. 노션 API는 번호 목록의 숫자를 주지 않으므로 연속된 numbered_list_item에 번호를 붙인다.
export function linesOf(blocks) {
  const out = [];
  let n = 0;
  for (const c of blocks) {
    const rt = c[c.type]?.rich_text;
    if (!rt) continue;
    const t = plain(rt);
    if (c.type === "numbered_list_item") { n += 1; out.push(`${n}. ${t}`); }
    else { n = 0; out.push(t); }
  }
  return out;
}

export function parseSermonPage(p) {
  const pr = p.properties || {};
  return {
    id: p.id.replace(/-/g, ""),
    date: pr.Date?.date?.start?.slice(0, 10) || null,
    kind: (pr["설교"]?.multi_select || []).map((x) => x.name)[0] || "설교",
    title: plain(pr.Name?.title),
    passage: plain(pr["본문"]?.rich_text),
    series: pr["시리즈"]?.select?.name || "",
    bible: pr["성경"]?.select?.name || "",
    preacher: pr["설교자"]?.select?.name || "",
    d6: (pr["성구암송 | 새김D6"]?.relation || []).map((r) => r.id.replace(/-/g, "")),
    cover: Boolean(p.cover),
  };
}

export function youtubeId(url = "") {
  const m = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : null;
}

// 블록들에서 영상 · 요약 · 적용질문 추출 (콜아웃 안쪽까지)
const QLINE = /^(?:Q\s*)?\d+[.)]\s*/i;
// 나눔 질문: 「1. 질문」 형식, 또는 「1 도입」·「해석」 같은 꼬리표 다음 줄에 질문이 오는 형식(2026-12 대림절부터)
const QLABEL = /^(?:\d+\s*)?(도입|관찰|해석|적용|나눔|묵상|결단|기도)\s*$/;
// 결과: [{ n: 번호, label: 꼬리표, q: 질문 }]. 번호 없는 꼬리표(「해석」)는 앞 번호에 묶인다.
function parseQuestions(text) {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  if (lines.some((l) => QLINE.test(l))) {
    return lines.filter((l) => QLINE.test(l)).map((l, i) => ({ n: Number((l.match(/\d+/) || [i + 1])[0]), label: "", q: l.replace(QLINE, "") }));
  }
  const out = [];
  let n = 0;
  // 한 줄 형식: 「2 해석 하나님은 왜 …?」
  const INLINE = /^(?:(\d+)\s*)?(도입|관찰|해석|적용|나눔|묵상|결단|기도)\s+(\S.*)$/;
  if (lines.some((l) => INLINE.test(l))) {
    for (const l of lines) {
      const m = l.match(INLINE);
      if (!m) continue;
      n = m[1] ? Number(m[1]) : n || 1;
      out.push({ n, label: m[2], q: m[3].trim() });
    }
    return out;
  }
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(QLABEL);
    if (m && lines[i + 1] && !QLABEL.test(lines[i + 1])) {
      const num = lines[i].match(/^(\d+)/);
      n = num ? Number(num[1]) : n || 1;
      out.push({ n, label: m[1], q: lines[i + 1] });
      i++;
    }
  }
  return out;
}
// 본문: 한 문단에 절이 이어 붙은 형식(「51:17여호와의… 18네가…」)도 절 번호가 차례로 이어질 때만 나눈다
function parseVerses(text) {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const verses = [];
  let head = "";
  for (const l of lines) {
    const m = l.match(/^(\d{1,3})\s*(.+)$/);
    if (m && !/^\d+:\d/.test(l)) verses.push({ n: m[1], t: m[2] });
    else if (!verses.length && !head) head = l;
    else if (verses.length && /^[가-힣A-Za-z0-9 ]{1,12}\s*\d+:\d+/.test(l) && l.length < 40) verses.push({ n: "", t: l, sub: true });
    else if (verses.length) verses[verses.length - 1].t += " " + l;
  }
  if (verses.length >= 2) return { head, verses };
  // 이어 붙은 형식
  const body = lines.filter((l) => l !== head).join(" ");
  const re = /(?:(\d{1,3}):)?(\d{1,3})(?=[가-힣"'“‘(])/g;
  const marks = [];
  let ch = null, v = null, mm;
  while ((mm = re.exec(body))) {
    const c = mm[1] ? Number(mm[1]) : null, n = Number(mm[2]);
    const ok = v === null ? true : (c !== null ? (c === ch || c === ch + 1) : n === v + 1);
    if (!ok) continue;
    if (c !== null) ch = c;
    v = n;
    marks.push({ at: mm.index, len: mm[0].length, label: c !== null ? `${c}:${n}` : String(n) });
  }
  if (marks.length < 2) return verses.length ? { head, verses } : null;
  const out = marks.map((k, i) => ({ n: k.label, t: body.slice(k.at + k.len, i + 1 < marks.length ? marks[i + 1].at : undefined).trim() }));
  return { head: head || body.slice(0, marks[0].at).trim(), verses: out };
}
export function extractFromBlocks(flat) {
  let video = null, summary = "", questions = [], scripture = null, pdf = null, prayers = [];
  for (const b of flat) {
    if (b.kind === "video" && !video) video = youtubeId(b.url);
    if (b.kind === "pdf" && !pdf) pdf = { block: b.block, name: b.name };
    if (b.kind !== "callout") continue;
    const text = b.text.trim();
    const icon = b.icon || "";
    if (/설교\s*요약/.test(text)) {
      const [s, q] = text.replace(/^.*?설교\s*요약\s*/s, "").split(/적용\s*질문/);
      summary = (s || "").trim();
      if (q) questions = parseQuestions(q);
    } else if (icon.includes("drafts") && !summary) {
      summary = text;
    } else if (icon.includes("book") && !scripture) {
      scripture = parseVerses(text);
    } else if (/^\s*기도\s*제목/.test(text)) {
      prayers = text.replace(/^\s*기도\s*제목\s*/, "").split("\n").map((l) => l.trim()).filter((l) => /^\d+[.)]/.test(l)).map((l) => l.replace(/^\d+[.)]\s*/, ""));
    } else if ((icon.includes("thought-dialogue") || /^\s*(Q\s*)?1[.)]\s/i.test(text)) && !questions.length) {
      questions = parseQuestions(text);
    }
  }
  // 아이콘을 못 읽는 경우를 위해 내용으로도 판별
  const calls = flat.filter((b) => b.kind === "callout").map((b) => b.text.trim()).filter(Boolean);
  const verseLike = (t) => t.split("\n").filter((l) => /^\d{1,3}\s*[^\d\s:.)]/.test(l.trim())).length >= 2;
  if (!scripture) {
    const t = calls.find(verseLike);
    if (t) scripture = parseVerses(t);
  }
  if (!summary) {
    const rest = calls.filter((t) => !verseLike(t) && !/^\s*기도\s*제목/.test(t) && !/^\s*(Q\s*)?1[.)]/i.test(t) && !/영상|다시보기/.test(t.split("\n")[0]) && !/소그룹|질문/.test(t.split("\n")[0]));
    rest.sort((a, b) => b.length - a.length);
    if (rest[0] && rest[0].length > 60) summary = rest[0];
  }
  return { video, summary, questions, scripture, pdf, prayers };
}

async function children(id, rev) {
  const out = [];
  let cursor;
  do {
    const r = await nf(`/blocks/${id}/children?page_size=100${cursor ? `&start_cursor=${cursor}` : ""}`, undefined, rev);
    out.push(...r.results);
    cursor = r.has_more ? r.next_cursor : null;
  } while (cursor);
  return out;
}

// 블록 → 평탄화 목록 ({kind,text,url,icon}); 콜아웃은 안쪽 텍스트와 영상까지 포함
async function flatten(id) {
  const top = await children(id);
  const flat = [];
  for (const b of top) {
    if (b.type === "video") {
      flat.push({ kind: "video", url: b.video?.external?.url || b.video?.file?.url || "" });
    } else if (b.type === "pdf") {
      flat.push({ kind: "pdf", block: b.id, name: plain(b.pdf?.caption) || b.pdf?.name || "" });
    } else if (b.type === "callout") {
      const icon = JSON.stringify(b.callout.icon || {});
      let text = plain(b.callout.rich_text);
      if (b.has_children) {
        const kids = await children(b.id);
        const extra = [];
        for (const c of kids) {
          if (c.type === "video") flat.push({ kind: "video", url: c.video?.external?.url || "" });
          else if (c.type === "quote" || c.type === "paragraph") {
            const grand = c.has_children ? await children(c.id) : [];
            extra.push({ type: c.type, [c.type]: c[c.type] }, ...grand);
          } else extra.push(c);
        }
        const more = linesOf(extra);
        if (more.length) text += "\n" + more.join("\n");
      }
      flat.push({ kind: "callout", text, icon });
    }
  }
  return flat;
}

export const notionSermonMetaAll = () => memo("sermons", 120000, sermonMetaAllRaw);
async function sermonMetaAllRaw() {
  const out = [];
  let cursor;
  do {
    const r = await nf(`/databases/${SERMON_DB}/query`, {
      filter: { property: "설교자", select: { equals: PREACHER } },
      sorts: [{ property: "Date", direction: "descending" }],
      page_size: 100,
      ...(cursor ? { start_cursor: cursor } : {}),
    });
    out.push(...r.results.map(parseSermonPage).filter((s) => s.date));
    cursor = r.has_more ? r.next_cursor : null;
  } while (cursor);
  return out;
}

export async function notionSermonDetail(meta) {
  const flat = await flatten(meta.id);
  return { ...meta, ...extractFromBlocks(flat) };
}

export async function notionSermonById(id) {
  const p = await nf(`/pages/${id}`);
  return notionSermonDetail(parseSermonPage(p));
}

export async function notionHoneyAudio(date) {
  const r = await nf(`/databases/${HONEY_DB}/query`, { filter: { property: "날짜", date: { equals: date } }, page_size: 1 });
  const p = r.results[0];
  return p?.properties?.["음원"]?.url || null;
}

// ── 꿀성경 하루: 음원 + D6 암송 연결 ──
export async function notionHoneyMeta(date) {
  const r = await nf(`/databases/${HONEY_DB}/query`, { filter: { property: "날짜", date: { equals: date } }, page_size: 1 });
  const p = r.results[0];
  if (!p) return null;
  return {
    audio: p.properties?.["음원"]?.url || null,
    d6: (p.properties?.["D6 암송"]?.relation || []).map((x) => x.id.replace(/-/g, "")),
  };
}

const titleOf = (props) => {
  for (const k of Object.keys(props)) if (props[k].type === "title") return plain(props[k].title);
  return "";
};

// D6 카드(목록용): 구절 + 개역개정 본문
export async function notionD6Card(id) {
  const p = await nf(`/pages/${id}`);
  const pr = p.properties;
  const ref = titleOf(pr) || plain(pr["Verses"]?.rich_text);
  const text = plain(pr["개역개정"]?.rich_text).replace(/\s*\([^)]*\)\s*$/, "");
  return { id, ref, text };
}

// D6 상세: 구절·영어·오디오·본문 섹션. 하루 보관한다(노션에 직접 올린 음성만 /api/vid가 그때그때 새 주소로 넘겨 준다)
export async function notionD6Detail(id) {
  const p = await nf(`/pages/${id}`);
  const pr = p.properties;
  const ref = titleOf(pr) || plain(pr["Verses"]?.rich_text);
  const verse = plain(pr["개역개정"]?.rich_text);
  const nkjv = plain(pr["NKJV"]?.rich_text);
  const audios = [];
  const sections = [];
  for (const b of await children(id)) {
    if (b.type !== "callout") continue;
    let text = plain(b.callout.rich_text);
    if (b.has_children) {
      for (const c of await children(b.id)) {
        if (c.type === "audio") audios.push({ url: c.audio?.external?.url || `/api/vid/${c.id.replace(/-/g, "")}`, label: plain(c.audio?.caption) || "" });
        else if (c[c.type]?.rich_text) text += "\n" + plain(c[c.type].rich_text);
      }
    }
    text = text.trim();
    if (!text) continue;
    const lines = text.split("\n");
    const first = lines[0].trim();
    const known = ["들어가며", "본문의 자리", "성경의 숲", "신학 인사이트", "원어 설명", "삶의 자리"];
    if (known.includes(first)) sections.push({ title: first, body: lines.slice(1).join("\n").trim() });
  }
  // 본문 칸에 없는 해설은 속성에서 채운다(본문 칸이 일부만 있는 페이지도 빠짐없이 보이도록)
  const have = new Set(sections.map((x) => x.title));
  for (const [k, title] of [["말씀의 배경", "본문의 자리"], ["메시지 연결", "성경의 숲"], ["신학 인사이트", "신학 인사이트"], ["핵심단어", "원어 설명"], ["적용점", "삶의 자리"]]) {
    if (have.has(title)) continue;
    const body = plain(pr[k]?.rich_text).trim();
    if (body && body !== "null") { sections.push({ title, body }); have.add(title); }
  }
  const ORDER = ["들어가며", "본문의 자리", "성경의 숲", "신학 인사이트", "원어 설명", "삶의 자리"];
  sections.sort((a, b) => ORDER.indexOf(a.title) - ORDER.indexOf(b.title));
  const topics = (pr["주제"]?.multi_select || []).map((o) => o.name);
  return { id, ref, verse, nkjv, audios, sections, topics, sub: pr["세부주제"]?.select?.name || "" };
}

// 연결 점검용 (비밀키는 노출하지 않음)
export async function notionDiagnose() {
  const out = { token: Boolean(TOKEN), steps: [] };
  if (!TOKEN) return out;
  const step = async (name, fn) => {
    try { out.steps.push({ name, ok: true, info: await fn() }); }
    catch (e) { out.steps.push({ name, ok: false, info: e.message }); }
  };
  await step("설교 DB 읽기 (장가람 목사)", async () => {
    const all = await notionSermonMetaAll();
    return `${all.length}건 · 최신 ${all[0]?.date} ${all[0]?.title}`;
  });
  await step("설교 DB 읽기 (전체 설교자, 첫 100건 기준)", async () => {
    const r = await nf(`/databases/${SERMON_DB}/query`, { page_size: 100 });
    return `${r.results.length}건${r.has_more ? " 이상" : ""}`;
  });
  await step("꿀보다성경 DB 읽기", async () => {
    const r = await nf(`/databases/${HONEY_DB}/query`, { page_size: 1 });
    return `${r.results.length ? "읽힘" : "비어 있음"}`;
  });
  await step("오늘 설교 페이지 내용(영상·요약)", async () => {
    const all = await notionSermonMetaAll();
    const d = await notionSermonDetail(all[0]);
    return `영상 ${d.video ? "있음" : "없음"} · 요약 ${d.summary ? d.summary.length + "자" : "없음"} · 질문 ${d.questions.length}개`;
  });
  await step("이 사이트가 쓰는 노션 연결 이름", async () => {
    const r = await nf("/users/me");
    return `${r.name || "(이름 없음)"} · ${r.bot?.workspace_name || "워크스페이스 불명"}`;
  });
  await step("블로그 글 DB 읽기", async () => {
    const r = await nf(`/databases/${BLOG_DB}/query`, { page_size: 1 });
    return `읽힘 (${r.results.length ? "글 있음" : "글 없음"})`;
  });
  await step("댓글 DB 읽기", async () => {
    const r = await nf(`/databases/${COMMENT_DB}/query`, { page_size: 1 });
    return `읽힘 (댓글 ${r.results.length ? "있음" : "없음"})`;
  });
  await step("정착 안내 DB 읽기", async () => {
    const r = await nf(`/databases/${SETTLE_DB}/query`, { page_size: 100, filter: { property: "공개", checkbox: { equals: true } } });
    return `공개 ${r.results.length}건${r.has_more ? "+" : ""}`;
  });
  await step("새김D6 DB 목록 읽기", async () => {
    const list = await notionD6All();
    return `${list.length}건`;
  });
  return out;
}

// 설교 페이지 커버(썸네일) 주소. 서명 URL은 곧 만료되므로 캐시하지 않고 그때그때 읽는다.
export async function notionCoverUrl(id) {
  const p = await freshGet(`/pages/${id}`);
  return p?.cover?.file?.url || p?.cover?.external?.url || null;
}

// 새김D6 전체 목록(암송 탭용). 실패하면 호출한 쪽에서 내장 데이터로 대체한다.
const D6_DB = "2dbef6b3672f80198f87da78c50f9a4e"; // 데이터베이스 주소의 ID (데이터 소스 ID와 다름)
export const notionD6All = () => memo("d6all", 300000, d6AllRaw);
async function d6AllRaw() {
  const out = [];
  let cursor;
  for (let i = 0; i < 10; i++) {
    const r = await nf(`/databases/${D6_DB}/query`, { page_size: 100, ...(cursor ? { start_cursor: cursor } : {}) });
    for (const p of r.results) {
      const pr = p.properties;
      const ref = titleOf(pr) || plain(pr["Verses"]?.rich_text);
      if (!ref) continue;
      out.push({ id: p.id.replace(/-/g, ""), ref, text: plain(pr["개역개정"]?.rich_text).replace(/\s*\([^)]*\)\s*$/, ""), topics: (pr["주제"]?.multi_select || []).map((o) => o.name.replace(/\s*\(.*\)\s*$/, "")), sub: pr["세부주제"]?.select?.name || "" });
    }
    if (!r.has_more) break;
    cursor = r.next_cursor;
  }
  return out;
}

// ───────── 블로그 글 DB (홈페이지용) ─────────
export const BLOG_DB = process.env.BLOG_DB || "af125186a4ac4c2986f6d9dd5b933791";

const localDay = (iso) => (iso ? new Intl.DateTimeFormat("en-CA", { timeZone: "America/Indianapolis" }).format(new Date(iso)) : "");

function parseBlogPage(p) {
  const pr = p.properties;
  return {
    id: p.id.replace(/-/g, ""),
    title: titleOf(pr) || "제목 없음",
    cat: pr["카테고리"]?.select?.name || "",
    // 쓴 날이 있으면 그 날, 없으면 노션에 올린 날(인디애나 시간)
    created: pr["쓴 날"]?.date?.start?.slice(0, 10) || localDay(p.created_time),
    posted: localDay(p.created_time),
    pinned: pr["지정일"]?.date?.start?.slice(0, 10) || "",
    summary: plain(pr["요약"]?.rich_text),
    author: plain(pr["저자"]?.rich_text),
    types: (pr["유형"]?.multi_select || []).map((o) => o.name),
    tags: (pr["태그"]?.multi_select || []).map((o) => o.name),
    video: youtubeId(pr["영상"]?.url || ""),
    cover: Boolean(p.cover),
    subtitle: plain(pr["부제"]?.rich_text),
    series: pr["시리즈"]?.select?.name || "",
    part: pr["편"]?.number ?? null,
    partLabel: plain(pr["편 이름"]?.rich_text),
    topics: (pr["주제"]?.multi_select || []).map((o) => o.name),
    bibles: (pr["성경"]?.multi_select || []).map((o) => o.name),
    books: (pr["서재 책"]?.relation || []).map((r) => r.id.replace(/-/g, "")),
    place: plain(pr["장소"]?.rich_text),
    lat: pr["위도"]?.number ?? null,
    lon: pr["경도"]?.number ?? null,
    church: Boolean(pr["교회 홈페이지"]?.checkbox),
  };
}

export const notionBlogAll = () => memo("blog", 60000, blogAllRaw);
async function blogAllRaw() {
  const out = [];
  let cursor;
  for (let i = 0; i < 5; i++) {
    const r = await nf(`/databases/${BLOG_DB}/query`, {
      page_size: 100,
      filter: { property: "공개", checkbox: { equals: true } },
      sorts: [{ timestamp: "created_time", direction: "descending" }],
      ...(cursor ? { start_cursor: cursor } : {}),
    });
    out.push(...r.results.map(parseBlogPage));
    if (!r.has_more) break;
    cursor = r.next_cursor;
  }
  return out;
}

// 글 하나: 메타 + 본문 블록(1단계 하위 포함)
// 노션의 2단·3단 배열은 단을 풀어 왼쪽 단부터 차례로 잇는다(나란히 놓은 사진은 화면에서 사진첩으로 묶인다)
async function openColumns(blocks) {
  const lists = blocks.filter((b) => b.type === "column_list");
  const inner = new Map();
  for (let i = 0; i < lists.length; i += 3) {
    await Promise.all(lists.slice(i, i + 3).map(async (b) => {
      const cols = await children(b.id);
      inner.set(b.id, (await Promise.all(cols.map((c) => children(c.id)))).flat());
    }));
  }
  return blocks.flatMap((b) => inner.get(b.id) || [b]);
}

async function pageBlocks(id) {
  const blocks = await openColumns(await children(id));
  const need = blocks.filter((b) => b.has_children && ["toggle", "callout", "quote", "bulleted_list_item", "numbered_list_item", "table"].includes(b.type));
  // 하위 블록은 다섯 개씩 함께 읽는다(하나씩 차례로 읽으면 긴 글에서 수십 초가 걸린다)
  for (let i = 0; i < need.length; i += 5) {
    await Promise.all(need.slice(i, i + 5).map(async (b) => { b.kids = await children(b.id); }));
  }
  return blocks;
}

// 카드뉴스 토글만 찾아 읽는다(글 전체 하위 블록을 읽지 않음)
export async function notionCardToggle(id, isCardToggle) {
  const top = await children(id);
  const tg = top.find(isCardToggle);
  if (!tg) return null;
  tg.kids = await children(tg.id);
  return tg;
}
export const notionMemo = memo;

export async function notionBlogPost(id) {
  const p = await nf(`/pages/${id}`);
  if (!p.properties["공개"]?.checkbox) return null;
  return { ...parseBlogPage(p), blocks: await pageBlocks(id) };
}

// 본문 이미지: 블록 id로 현재 유효한 파일 주소를 받아온다(서명 주소는 1시간 뒤 만료)
export async function notionImageUrl(blockId) {
  const b = await freshGet(`/blocks/${blockId}`);
  return b?.image?.file?.url || b?.image?.external?.url || null;
}
// 보관하지 않고 새로 읽는다. 그림을 한꺼번에 불러 노션 요청 제한(429)에 걸리면 잠시 쉬었다 다시 부른다
async function freshGet(path) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const r = await fetch(`https://api.notion.com/v1${path}`, {
      headers: { Authorization: `Bearer ${TOKEN}`, "Notion-Version": "2022-06-28" },
      cache: "no-store",
    });
    if (r.status === 429 || r.status >= 500) {
      const wait = Math.min(Number(r.headers.get("retry-after")) || attempt + 1, 3);
      await new Promise((x) => setTimeout(x, (wait + Math.random()) * 1000));
      continue;
    }
    return r.ok ? r.json() : null;
  }
  return null;
}
// 노션에 올린 동영상 파일의 새 서명 주소(1시간 유효)
export async function notionVideoUrl(blockId) {
  const r = await fetch(`https://api.notion.com/v1/blocks/${blockId}`, {
    headers: { Authorization: `Bearer ${TOKEN}`, "Notion-Version": "2022-06-28" },
    cache: "no-store",
  });
  if (!r.ok) return null;
  const b = await r.json();
  return (b.video || b.audio)?.file?.url || null;
}

// ───────── 댓글 (노션 "댓글 (홈페이지용)" DB) ─────────
export const COMMENT_DB = process.env.COMMENT_DB || "baeecbdfa0c9450484dd71e85d97ba31";

export async function notionComments(target) {
  const r = await fetch(`https://api.notion.com/v1/databases/${COMMENT_DB}/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Notion-Version": "2022-06-28", "Content-Type": "application/json" },
    cache: "no-store",
    body: JSON.stringify({
      page_size: 100,
      filter: { and: [
        { property: "대상", rich_text: { equals: target } },
        { property: "숨김", checkbox: { equals: false } },
      ] },
      sorts: [{ timestamp: "created_time", direction: "ascending" }],
    }),
  });
  if (!r.ok) throw new Error(`Notion ${r.status} comments`);
  const j = await r.json();
  return j.results.map((p) => ({
    id: p.id,
    name: plain(p.properties["이름"]?.title),
    text: plain(p.properties["내용"]?.rich_text),
    at: p.created_time,
  }));
}

export async function notionAddComment({ name, text, target, label }) {
  const body = JSON.stringify({
    parent: { database_id: COMMENT_DB },
    properties: {
      "이름": { title: [{ text: { content: name } }] },
      "내용": { rich_text: [{ text: { content: text } }] },
      "대상": { rich_text: [{ text: { content: target } }] },
      "글 제목": { rich_text: [{ text: { content: label || "" } }] },
    },
  });
  let last;
  for (let i = 0; i < 4; i++) {
    const r = await fetch("https://api.notion.com/v1/pages", {
      method: "POST",
      headers: { Authorization: `Bearer ${TOKEN}`, "Notion-Version": "2022-06-28", "Content-Type": "application/json" },
      body,
    });
    if (r.ok) {
      const p = await r.json();
      return { id: p.id, name, text, at: p.created_time };
    }
    last = r;
    if (r.status !== 429) break;
    const wait = Math.min(Number(r.headers.get("retry-after")) || 1, 4);
    await new Promise((x) => setTimeout(x, wait * 1000));
  }
  const t = await last.text();
  const e = new Error(`Notion ${last.status} add comment ${t.slice(0, 200)}`);
  e.status = last.status;
  throw e;
}

// ───────── 정착 안내 DB (홈페이지용) ─────────
export const SETTLE_DB = process.env.SETTLE_DB || "90c3844e78684331981eab6ea26886eb";
const SETTLE_KEYS = { 도착: "arrival", 행정: "admin", 주거: "housing", 생활: "daily_life", 교육: "education", 의료: "healthcare", 꿀팁: "pro_tips" };
const SHELF = { 매년: "yearly", 수시: "monthly", "변함 적음": "stable" };

function parseSettlePage(p) {
  const pr = p.properties;
  const links = plain(pr["공식 링크"]?.rich_text).split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    const [a, ...b] = l.split("|");
    const url = (b.join("|") || a).trim();
    return /^https?:\/\//.test(url) ? { label: b.length ? a.trim() : url, url } : null;
  }).filter(Boolean);
  return {
    id: p.id.replace(/-/g, ""),
    title: titleOf(pr) || "제목 없음",
    category: SETTLE_KEYS[pr["카테고리"]?.select?.name] || "pro_tips",
    sub: plain(pr["세부"]?.rich_text),
    church: pr["대상"]?.select?.name === "퍼듀" ? "purdue" : "all",
    summary: plain(pr["요약"]?.rich_text),
    verified: pr["확인일"]?.date?.start?.slice(0, 10) || "",
    shelf: SHELF[pr["갱신 주기"]?.select?.name] || "stable",
    tags: (pr["태그"]?.multi_select || []).map((o) => o.name),
    links,
    cover: !!(p.cover?.file?.url || p.cover?.external?.url),
    credit: plain(pr["이미지 출처"]?.rich_text),
  };
}

export const notionSettleAll = () => memo("settle", 60000, async () => {
  const out = [];
  let cursor;
  for (let i = 0; i < 5; i++) {
    const r = await nf(`/databases/${SETTLE_DB}/query`, {
      page_size: 100,
      filter: { property: "공개", checkbox: { equals: true } },
      ...(cursor ? { start_cursor: cursor } : {}),
    });
    out.push(...r.results.map(parseSettlePage));
    if (!r.has_more) break;
    cursor = r.next_cursor;
  }
  return out;
});

export async function notionSettlePost(id) {
  const p = await nf(`/pages/${id}`);
  if (!p.properties["공개"]?.checkbox) return null;
  return { ...parseSettlePage(p), blocks: await pageBlocks(id) };
}

// ───────── 서재 (홈페이지용) ─────────
export const LIB_DB = process.env.LIB_DB || "92be9c6f405b4bf1a9c8f9eabf3f2480";
const rel = (pr, k) => (pr[k]?.relation || []).map((r) => r.id.replace(/-/g, ""));
function parseLibPage(p) {
  const pr = p.properties;
  const t = (k) => plain(pr[k]?.rich_text);
  return {
    id: p.id.replace(/-/g, ""),
    title: titleOf(pr) || "제목 없음",
    original: t("원제"), author: t("저자"), translator: t("번역"), publisher: t("출판사"), year: t("출간"),
    pages: pr["쪽수"]?.number ?? null,
    line: t("한마디"), lineSrc: t("출처"),
    kind: pr["분류"]?.select?.name || "",
    status: pr["출간 상태"]?.select?.name || "",
    who: (pr["대상"]?.multi_select || []).map((o) => o.name),
    level: pr["난이도"]?.select?.name || "",
    topics: (pr["주제"]?.multi_select || []).map((o) => o.name),
    color: pr["표지색"]?.select?.name || "남색",
    buy: pr["구입 링크"]?.url || "",
    order: pr["순서"]?.number ?? 999,
    cover: !!(p.cover?.file?.url || p.cover?.external?.url),
    noted: pr["정리한 날"]?.date?.start?.slice(0, 10) || "",
    withBooks: [...new Set([...rel(pr, "함께 읽을 책"), ...rel(pr, "함께 읽을 책 (자동)")])],
    posts: rel(pr, "블로그 글"),
    month: /^\d{4}-\d{2}$/.test(t("이달의 책").trim()) ? t("이달의 책").trim() : "", // 이달의 책으로 거는 달 (예: 2027-01)
    lang: pr["언어"]?.select?.name === "English" ? "en" : "ko",
  };
}
export const notionLibAll = () => memo("lib", 60000, async () => {
  const r = await nf(`/databases/${LIB_DB}/query`, { page_size: 100, filter: { property: "공개", checkbox: { equals: true } } });
  return r.results.map(parseLibPage).sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, "ko"));
});
export async function notionLibPost(id) {
  const p = await nf(`/pages/${id}`);
  if (!p.properties["공개"]?.checkbox) return null;
  return { ...parseLibPage(p), blocks: await pageBlocks(id) };
}

// PDF 블록의 새 주소(노션 파일 주소는 1시간이면 만료되므로 그때그때 받는다)
export async function notionBlockFileUrl(blockId) {
  const b = await nf(`/blocks/${blockId}`, undefined, 600);
  const f = b[b.type];
  return f?.file?.url || f?.external?.url || null;
}

// 블록이 이 설교 페이지에 속하는지 확인 (아무 블록이나 내려받지 못하게)
export async function notionBlockParent(blockId) {
  const b = await nf(`/blocks/${blockId}`);
  return (b.parent?.page_id || "").replace(/-/g, "");
}

// ── 교회 홈페이지 행사 포스터 (퍼듀교회 Events) ──
const EVENTS_DB = "166ef6b3672f80728c02e24c3495119a";
export const notionPosters = () => memo("posters", 120000, async () => {
  const r = await nf(`/databases/${EVENTS_DB}/query`, {
    page_size: 50,
    filter: { property: "홈페이지 포스터", checkbox: { equals: true } },
    sorts: [{ property: "Date", direction: "ascending" }],
  });
  return r.results.map((p) => {
    const pr = p.properties;
    const files = pr["포스터"]?.files || [];
    return {
      id: p.id.replace(/-/g, ""),
      title: plain(pr.Event?.title),
      start: pr.Date?.date?.start?.slice(0, 10) || "",
      end: (pr.Date?.date?.end || pr.Date?.date?.start || "").slice(0, 10),
      hasPoster: files.length > 0,
    };
  });
});
// ver(노션 수정 시각)가 바뀌면 보관본을 쓰지 않고 새로 읽는다. 아니면 새 주소에 옛 그림이 담겨 하루 동안 남는다
export async function notionPosterUrl(id, ver = "") {
  const p = await nf(`/pages/${id}`, undefined, 600, ver && `-${ver}`);
  const pr = p.properties;
  if (!pr["홈페이지 포스터"]?.checkbox && !evFlag(pr, "교회소식게시") && !evFlag(pr, "교회일정게시")) return null;
  const f = (pr["포스터"]?.files || [])[0];
  return f?.file?.url || f?.external?.url || (await notionFirstImage(id, 600)) || null;
}
// 「포스터」 칸이 비어 있으면 본문 첫 그림을 포스터로 쓴다(성도들은 본문에 그림을 올리는 경우가 많다)
export async function notionFirstImage(id, rev = 86400) {
  const r = await nf(`/blocks/${id}/children?page_size=20`, undefined, rev);
  const b = (r.results || []).find((x) => x.type === "image");
  return b ? (b.image.file?.url || b.image.external?.url || null) : null;
}

// 본문에 그림이 없는 행사의 안내 글 앞부분(첫 화면 가로 카드용)
export async function notionLead(id, max = 5) {
  const r = await nf(`/blocks/${id}/children?page_size=20`);
  const out = [];
  for (const b of r.results || []) {
    let t = plain(b[b.type]?.rich_text);
    if (b.type === "callout" && !t.trim() && b.has_children) t = (await children(b.id)).map((k) => plain(k[k.type]?.rich_text)).join("\n");
    out.push(...t.split("\n").map((x) => x.trim()).filter(Boolean));
    if (out.length >= max) break;
  }
  return out.slice(0, max);
}

// ── 행사 갤러리 (퍼듀교회 Events) ──
const evFlag = (pr, name) => Boolean(Object.entries(pr).find(([k]) => k.replace(/[\u0000-\u001f]/g, "") === name)?.[1]?.checkbox);
function parseEvent(p) {
  const pr = p.properties;
  return {
    id: p.id.replace(/-/g, ""),
    title: plain(pr.Event?.title) || "행사",
    start: pr.Date?.date?.start?.slice(0, 10) || "",
    end: (pr.Date?.date?.end || pr.Date?.date?.start || "").slice(0, 10),
    cats: (pr.category?.multi_select || []).map((o) => o.name),
    cover: !!(p.cover?.file?.url || p.cover?.external?.url),
    poster: (pr["포스터"]?.files || []).length > 0,
    v: Date.parse(p.last_edited_time || "") || 0, // 그림 주소에 붙여, 노션에서 포스터를 바꾸면 저장해 둔 옛 그림 대신 새 그림이 나오게
    home: Boolean(pr["홈페이지 포스터"]?.checkbox),
    news: evFlag(pr, "교회소식게시"),
    cal: evFlag(pr, "교회일정게시"),
    apply: Boolean(pr["신청 받기"]?.checkbox),
    form: pr["신청 양식"]?.select?.name || "기본",
    due: (pr["신청 마감"]?.date?.start || pr.Date?.date?.start || "").slice(0, 10),
  };
}
export async function notionEventMeta(id) {
  const e = parseEvent(await nf(`/pages/${id}`));
  // 「신청 받기」만 켠 행사(달력·소식에 올리지 않는 상시 양육 과정)도 신청 창구는 열어 준다
  return e.news || e.cal || e.apply ? e : null;
}
export const notionEvents = (since) => memo("events:" + since, 120000, async () => {
  const r = await nf(`/databases/${EVENTS_DB}/query`, {
    page_size: 100,
    filter: { property: "Date", date: { on_or_after: since } },
    sorts: [{ property: "Date", direction: "ascending" }],
  });
  return r.results.map(parseEvent).filter((e) => e.news || e.cal);
});
export async function notionEventPost(id) {
  const p = await nf(`/pages/${id}`);
  const e = parseEvent(p);
  if (!e.news && !e.cal) return null;
  return { ...e, blocks: await pageBlocks(id) };
}

// ── 기도제목 접수 (공개 화면에 절대 표시하지 않음) ──
export const PRAYER_DB = process.env.PRAYER_DB || "433ef6b3672f8108ba5fc87dedd3b781";
export async function notionAddPrayer({ name, text, scope, contact, phone }) {
  const rt = (t) => [{ text: { content: t } }];
  const r = await fetch("https://api.notion.com/v1/pages", {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Notion-Version": "2022-06-28", "Content-Type": "application/json" },
    body: JSON.stringify({
      parent: { database_id: PRAYER_DB },
      properties: {
        "이름": { title: rt(name || "(이름 없음)") },
        "기도제목": { rich_text: rt(text) },
        "공개 범위": { select: { name: scope } },
        "연락 희망": { checkbox: !!contact },
        "연락처": { rich_text: rt(phone || "") },
      },
    }),
  });
  if (!r.ok) throw new Error(`Notion ${r.status} prayer ${(await r.text()).slice(0, 200)}`);
  return true;
}

// ── 새가족 등록 접수 ──
export const REGISTER_DB = process.env.REGISTER_DB || "433ef6b3672f816da19dcac64ca92a4f";
export async function notionAddRegister(f) {
  const rt = (t) => [{ text: { content: t } }];
  const props = {
    "성함": { title: rt(f.name) },
    "부서": { select: { name: f.dept } }, "성별": { select: { name: f.sex } },
    "신급": { select: { name: f.faith } }, "직분": { select: { name: f.role } },
    "가족 등록": { rich_text: rt(f.family || "") },
  };
  if (f.birth) props["생일"] = { date: { start: f.birth } };
  if (f.phone) props["연락처"] = { phone_number: f.phone };
  if (f.email) props["이메일"] = { email: f.email };
  const r = await fetch("https://api.notion.com/v1/pages", {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Notion-Version": "2022-06-28", "Content-Type": "application/json" },
    body: JSON.stringify({ parent: { database_id: REGISTER_DB }, properties: props }),
  });
  if (!r.ok) throw new Error(`Notion ${r.status} register ${(await r.text()).slice(0, 200)}`);
  return true;
}

// ── 행사 신청 접수 (연락처·주소가 있으니 공개 화면에 절대 표시하지 않음) ──
export const APPLY_DB = process.env.APPLY_DB || "434ef6b3672f8166b24fe97a0190b26a";
export async function notionAddApply(f) {
  const rt = (t) => [{ text: { content: t } }];
  const props = {
    "이름": { title: rt(f.name) },
    "행사": { relation: [{ id: f.event }] },
    "부서": { select: { name: f.dept } },
    "연락처": { phone_number: f.phone },
    "메모": { rich_text: rt(f.memo || "") },
  };
  if (f.count) props["인원"] = { number: f.count };
  if (f.birth) { props["생년월일"] = { date: { start: f.birth } }; props["생년 공개"] = { checkbox: !!f.yearOpen }; }
  if (f.form === "생일한상") {
    props["라이드 필요"] = { checkbox: !!f.ride };
    props["주소"] = { rich_text: rt(f.addr || "") };
    props["라이드 도움 가능"] = { checkbox: !!f.helper };
  }
  const r = await fetch("https://api.notion.com/v1/pages", {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Notion-Version": "2022-06-28", "Content-Type": "application/json" },
    body: JSON.stringify({ parent: { database_id: APPLY_DB }, properties: props }),
  });
  if (!r.ok) throw new Error(`Notion ${r.status} apply ${(await r.text()).slice(0, 200)}`);
  return true;
}

// ── 사역 신청 접수 (연락처가 있으니 공개 화면에 절대 표시하지 않음) ──
export const SERVE_DB = process.env.SERVE_DB || "447ef6b3672f814bbba5d4ddeacb217b";
export async function notionAddServe(f) {
  const rt = (t) => [{ text: { content: t } }];
  const props = {
    "이름": { title: rt(f.name) },
    "사역": { select: { name: f.ministry } },
    "연락처": { phone_number: f.phone },
    "소속부서": { select: { name: f.dept } },
    "세례": { select: { name: f.baptism } },
  };
  if (f.kind) { props["악기 분류"] = { select: { name: f.kind } }; props["악기명"] = { rich_text: rt(f.instrument) }; }
  if (f.picks?.length) props["희망 사역"] = { multi_select: f.picks.map((name) => ({ name })) };
  if (f.memo) props["메모"] = { rich_text: rt(f.memo) };
  if (f.other) props["기타 희망 사역"] = { rich_text: rt(f.other) };
  const r = await fetch("https://api.notion.com/v1/pages", {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Notion-Version": "2022-06-28", "Content-Type": "application/json" },
    body: JSON.stringify({ parent: { database_id: SERVE_DB }, properties: props }),
  });
  if (r.ok) return true;
  const why = `Notion ${r.status} serve ${(await r.text()).slice(0, 200)}`;
  console.error(why);
  // 「사역 신청」 표에 쓰지 못하면(연동이 아직 연결되지 않은 경우 등) 신청을 잃지 않도록 「행사 신청」 표에 적어 둔다
  const r2 = await fetch("https://api.notion.com/v1/pages", {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Notion-Version": "2022-06-28", "Content-Type": "application/json" },
    body: JSON.stringify({ parent: { database_id: APPLY_DB }, properties: {
      "이름": { title: rt(f.name) }, "연락처": { phone_number: f.phone },
      "메모": { rich_text: rt(`[사역 신청] ${f.picks?.length ? f.picks.join(", ") : f.ministry} · ${f.dept} · ${f.baptism}${f.kind ? ` · ${f.kind} ${f.instrument}` : ""}${f.other ? ` · 기타: ${f.other}` : ""}${f.memo ? ` · ${f.memo}` : ""}`.slice(0, 1900)) },
    } }),
  });
  if (!r2.ok) throw new Error(`${why} / fallback ${r2.status} ${(await r2.text()).slice(0, 200)}`);
  return true;
}

// ── 이음: 알럼나이 소식·기도제목·간증·칭찬 접수 (퍼듀스토리 표) ──
// 공개 화면에는 「공개 범위 = 홈페이지까지」이면서 목사님이 「홈페이지 게시」에 체크한 글만, 그것도 근황·이야기·칭찬·사진(6장까지)만 보인다.
// 기도제목·이메일·연락처는 어떤 경우에도 공개 화면으로 내보내지 않는다.
export const IEUM_DB = process.env.IEUM_DB || "204ef6b3672f80669adfc64b89c7e8e4";
export const IEUM_SCOPES = ["목회자만", "소식지까지", "홈페이지까지"];
const IEUM = {
  name: "퍼듀에서 함께한 가족 구성원의 이름을 기재해주세요.",
  from: "퍼듀교회에 처음 온 연도를 선택해주세요", to: "퍼듀교회를 떠난 연도를 선택해주세요",
  group: "퍼듀교회에서 속했던 공동체를 적어주세요.",
  news: "근황 및 기도제목", prayer: "기도제목", story: "간증", praise: "칭찬합니다.", church: "퍼듀교회를 칭찬해주세요",
  email: "이메일", phone: "연락처", photos: "사진", scope: "공개 범위", publish: "홈페이지 게시", subscribe: "소식지 구독", agree: "감사합니다.",
};
const NH = { Authorization: `Bearer ${TOKEN}`, "Notion-Version": "2022-06-28" };

// 사진 한 장을 노션에 올리고 file_upload id를 돌려준다(한 시간 안에 표에 붙여야 남는다)
async function notionUploadFile(buf, filename, type) {
  const c = await fetch("https://api.notion.com/v1/file_uploads", {
    method: "POST", headers: { ...NH, "Content-Type": "application/json" }, body: JSON.stringify({ filename, content_type: type }),
  });
  if (!c.ok) throw new Error(`Notion ${c.status} file_uploads ${(await c.text()).slice(0, 200)}`);
  const { id } = await c.json();
  const fd = new FormData();
  fd.append("file", new Blob([buf], { type }), filename);
  const s = await fetch(`https://api.notion.com/v1/file_uploads/${id}/send`, { method: "POST", headers: NH, body: fd });
  if (!s.ok) throw new Error(`Notion ${s.status} file send ${(await s.text()).slice(0, 200)}`);
  return id;
}

export async function notionAddIeum(f, photos = []) {
  // 노션 글상자 하나는 2,000자까지라 긴 글은 나눠 담는다
  const rt = (t = "") => (t.match(/[\s\S]{1,1900}/g) || []).map((c) => ({ text: { content: c } }));
  const props = {
    [IEUM.name]: { title: rt(f.name) },
    [IEUM.group]: { rich_text: rt(f.group) }, [IEUM.news]: { rich_text: rt(f.news) },
    [IEUM.prayer]: { rich_text: rt(f.prayer) }, [IEUM.story]: { rich_text: rt(f.story) }, [IEUM.praise]: { rich_text: rt(f.praise) },
    [IEUM.scope]: { select: { name: f.scope } }, [IEUM.subscribe]: { checkbox: !!f.subscribe }, [IEUM.agree]: { checkbox: true },
  };
  if (f.from) props[IEUM.from] = { number: f.from };
  if (f.to) props[IEUM.to] = { number: f.to };
  if (f.email) props[IEUM.email] = { email: f.email };
  if (f.phone) props[IEUM.phone] = { phone_number: f.phone };
  const files = [];
  for (const p of photos) files.push({ type: "file_upload", file_upload: { id: await notionUploadFile(p.buf, p.name, p.type) }, name: p.name });
  if (files.length) props[IEUM.photos] = { files };
  const r = await fetch("https://api.notion.com/v1/pages", {
    method: "POST", headers: { ...NH, "Content-Type": "application/json" },
    body: JSON.stringify({ parent: { database_id: IEUM_DB }, properties: props }),
  });
  if (!r.ok) throw new Error(`Notion ${r.status} ieum ${(await r.text()).slice(0, 200)}`);
  return true;
}

const ieumPublic = (pr) => pr[IEUM.publish]?.checkbox === true && pr[IEUM.scope]?.select?.name === "홈페이지까지";
export const notionIeumStories = () => memo("ieum", 120000, async () => {
  const r = await nf(`/databases/${IEUM_DB}/query`, {
    page_size: 60,
    filter: { and: [{ property: IEUM.publish, checkbox: { equals: true } }, { property: IEUM.scope, select: { equals: "홈페이지까지" } }] },
    sorts: [{ timestamp: "created_time", direction: "descending" }],
  }, 3600);
  return r.results.filter((p) => ieumPublic(p.properties)).map((p) => {
    const pr = p.properties;
    return {
      id: p.id.replace(/-/g, ""), name: plain(pr[IEUM.name]?.title),
      from: pr[IEUM.from]?.number || null, to: pr[IEUM.to]?.number || null, group: plain(pr[IEUM.group]?.rich_text),
      news: plain(pr[IEUM.news]?.rich_text), story: plain(pr[IEUM.story]?.rich_text), praise: plain(pr[IEUM.praise]?.rich_text),
      church: plain(pr[IEUM.church]?.rich_text),
      sent: p.created_time ? `${p.created_time.slice(0, 4)}년 ${Number(p.created_time.slice(5, 7))}월` : "",
      photos: Math.min((pr[IEUM.photos]?.files || []).length, 6),
    };
  });
});
// 게시 승인된 글의 사진만 내준다(승인 전에는 주소를 알아도 열리지 않는다)
export async function notionIeumPhotoUrl(id, n) {
  const p = await nf(`/pages/${id}`, undefined, 600);
  if (p.parent?.database_id?.replace(/-/g, "") !== IEUM_DB || !ieumPublic(p.properties)) return null;
  const f = (p.properties[IEUM.photos]?.files || [])[n];
  return f?.file?.url || f?.external?.url || null;
}
