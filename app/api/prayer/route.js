import { hasNotion, notionAddPrayer } from "../../../lib/notion";

const SCOPES = ["목회자", "새벽기도", "리더십"];
const hits = new Map();
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });

// 새 기도제목이 오면 목사님 휴대폰 알림(ntfy). 내용은 보내지 않고 접수 사실만.
async function notify(scope, contact) {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) return;
  try {
    await fetch("https://ntfy.sh/", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic, title: "새 기도제목 접수", message: `공개 범위: ${scope}${contact ? " · 연락 희망" : ""}`, click: "https://www.notion.so/433ef6b3672f8108ba5fc87dedd3b781", priority: 4 }),
      signal: AbortSignal.timeout(3000),
    });
  } catch {}
}

export async function POST(req) {
  if (!hasNotion()) return json({ error: "지금은 접수할 수 없습니다." }, 503);
  let b; try { b = await req.json(); } catch { return json({ error: "잘못된 요청입니다." }, 400); }
  if (b.website) return json({ ok: true }); // 자동 입력 방지
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "x";
  const now = Date.now(), last = hits.get(ip) || 0;
  if (now - last < 20000) return json({ error: "잠시 뒤에 다시 보내 주세요." }, 429);
  const text = String(b.text || "").trim().slice(0, 2000);
  const scope = SCOPES.includes(b.scope) ? b.scope : "목회자";
  if (text.length < 2) return json({ error: "기도제목을 적어 주세요." }, 400);
  try {
    await notionAddPrayer({ name: String(b.name || "").trim().slice(0, 40), text, scope, contact: !!b.contact, phone: String(b.phone || "").trim().slice(0, 40) });
    hits.set(ip, now);
    await notify(scope, !!b.contact);
    return json({ ok: true });
  } catch (e) { console.error(e.message); return json({ error: "보내지 못했습니다. 잠시 뒤에 다시 시도해 주세요." }, 502); }
}
