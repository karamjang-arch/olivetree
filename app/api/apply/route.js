import { hasNotion, notionAddApply, notionEventMeta, APPLY_DB } from "../../../lib/notion";
import { todayKey } from "../../../lib/content";
import { DEPTS, applyOpen } from "../../../lib/apply";

const hits = new Map();
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });

async function notify(ev, name) {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) return;
  try {
    await fetch("https://ntfy.sh/", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic, title: "행사 신청", message: `${ev} · ${name}`, click: `https://www.notion.so/${APPLY_DB}`, priority: 4 }),
      signal: AbortSignal.timeout(3000) });
  } catch {}
}

export async function POST(req) {
  if (!hasNotion()) return json({ error: "지금은 접수할 수 없습니다." }, 503);
  let b; try { b = await req.json(); } catch { return json({ error: "잘못된 요청입니다." }, 400); }
  if (b.website) return json({ ok: true });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "x";
  const now = Date.now(); if (now - (hits.get(ip) || 0) < 20000) return json({ error: "잠시 뒤에 다시 보내 주세요." }, 429);

  const id = String(b.event || "").replace(/-/g, "");
  if (!/^[0-9a-f]{32}$/.test(id)) return json({ error: "행사를 찾지 못했습니다." }, 400);
  let ev; try { ev = await notionEventMeta(id); } catch { ev = null; }
  if (!ev) return json({ error: "행사를 찾지 못했습니다." }, 404);
  if (!applyOpen(ev, todayKey())) return json({ error: "신청이 마감되었습니다." }, 410);

  const form = ev.form === "생일한상" ? "생일한상" : "기본";
  const f = {
    event: id, form,
    name: String(b.name || "").trim().slice(0, 60),
    dept: b.dept,
    phone: String(b.phone || "").trim().slice(0, 40),
    memo: String(b.memo || "").trim().slice(0, 1000),
  };
  if (!f.name) return json({ error: "이름을 적어 주세요." }, 400);
  if (!f.phone) return json({ error: "연락처를 적어 주세요." }, 400);
  if (!DEPTS[form].includes(f.dept)) return json({ error: "부서를 골라 주세요." }, 400);

  if (form === "생일한상") {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(b.birth || "")) return json({ error: "생일을 골라 주세요." }, 400);
    f.yearOpen = !b.hideYear;
    // 생년을 밝히지 않으면 올해(2026) 날짜로 저장. 2월 29일은 그대로 둔다.
    f.birth = f.yearOpen || b.birth.slice(5) === "02-29" ? b.birth : `2026-${b.birth.slice(5)}`;
    f.ride = !!b.ride; f.helper = !!b.helper;
    f.addr = String(b.addr || "").trim().slice(0, 300);
    if (f.ride && !f.addr) return json({ error: "라이드가 필요하시면 주소를 적어 주세요." }, 400);
  } else {
    const n = Number(b.count);
    f.count = Number.isInteger(n) && n >= 1 && n <= 30 ? n : 1;
  }

  try { await notionAddApply(f); hits.set(ip, now); await notify(ev.title, f.name); return json({ ok: true }); }
  catch (e) { console.error(e.message); return json({ error: "보내지 못했습니다. 잠시 뒤에 다시 시도해 주세요." }, 502); }
}
