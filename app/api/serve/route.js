import { hasNotion, notionAddServe, SERVE_DB } from "../../../lib/notion";
import { SERVE_OPEN, SERVE_DEPTS, SERVE_BAPTISM, SERVE_INSTR } from "../../../lib/serve";

const hits = new Map();
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });

// 새 신청이 오면 목사님 휴대폰 알림(ntfy). 이름과 사역 이름만 보낸다(연락처는 보내지 않는다).
async function notify(ministry, name) {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) return;
  try {
    await fetch("https://ntfy.sh/", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic, title: "사역 신청", message: `${ministry} · ${name}`, click: `https://www.notion.so/${SERVE_DB}`, priority: 4 }),
      signal: AbortSignal.timeout(3000) });
  } catch {}
}

export async function POST(req) {
  if (!hasNotion()) return json({ error: "지금은 접수할 수 없습니다." }, 503);
  let b; try { b = await req.json(); } catch { return json({ error: "잘못된 요청입니다." }, 400); }
  if (b.website) return json({ ok: true }); // 자동 입력 방지
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "x";
  const now = Date.now(); if (now - (hits.get(ip) || 0) < 20000) return json({ error: "잠시 뒤에 다시 보내 주세요." }, 429);
  const m = SERVE_OPEN[b.ministry];
  if (!m) return json({ error: "신청을 받는 사역을 찾지 못했습니다." }, 400);
  const s = (v, max) => String(v || "").trim().slice(0, max);
  const f = { ministry: m.name, name: s(b.name, 60), phone: s(b.phone, 40), dept: b.dept, baptism: b.baptism, kind: b.kind, instrument: s(b.instrument, 60) };
  if (!f.name) return json({ error: "이름을 적어 주세요." }, 400);
  if (!f.phone) return json({ error: "연락처를 적어 주세요." }, 400);
  if (!SERVE_DEPTS.includes(f.dept)) return json({ error: "소속부서를 골라 주세요." }, 400);
  if (!SERVE_BAPTISM.includes(f.baptism)) return json({ error: "세례교인만 신청하실 수 있습니다." }, 400);
  if (!SERVE_INSTR.includes(f.kind)) return json({ error: "관악기와 현악기 가운데 골라 주세요." }, 400);
  if (!f.instrument) return json({ error: "악기 이름을 적어 주세요." }, 400);
  try { await notionAddServe(f); hits.set(ip, now); await notify(f.ministry, f.name); return json({ ok: true }); }
  catch (e) { console.error(e.message); return json({ error: "보내지 못했습니다. 잠시 뒤에 다시 시도해 주세요." }, 502); }
}
