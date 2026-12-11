import { hasNotion, notionAddRegister } from "../../../lib/notion";

const OPT = {
  dept: ["주일학교", "청년부", "장년부"], sex: ["남", "여"],
  faith: ["원입(세례받지 않음)", "세례", "입교", "유아세례"], role: ["모름", "학생", "성도", "집사", "안수집사", "권사", "장로"],
};
const hits = new Map();
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });

async function notify(name, dept) {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) return;
  try {
    await fetch("https://ntfy.sh/", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic, title: "새가족 등록", message: `${name} · ${dept}`, click: "https://www.notion.so/433ef6b3672f816da19dcac64ca92a4f", priority: 4 }),
      signal: AbortSignal.timeout(3000) });
  } catch {}
}

export async function POST(req) {
  if (!hasNotion()) return json({ error: "지금은 접수할 수 없습니다." }, 503);
  let b; try { b = await req.json(); } catch { return json({ error: "잘못된 요청입니다." }, 400); }
  if (b.website) return json({ ok: true });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "x";
  const now = Date.now(); if (now - (hits.get(ip) || 0) < 20000) return json({ error: "잠시 뒤에 다시 보내 주세요." }, 429);
  const f = {
    name: String(b.name || "").trim().slice(0, 60),
    dept: b.dept, sex: b.sex, faith: b.faith, role: b.role,
    birth: /^\d{4}-\d{2}-\d{2}$/.test(b.birth || "") ? b.birth : "",
    phone: String(b.phone || "").trim().slice(0, 40),
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email || "") ? b.email.trim() : "",
    family: String(b.family || "").trim().slice(0, 1500),
  };
  if (!f.name) return json({ error: "성함을 적어 주세요." }, 400);
  for (const k of Object.keys(OPT)) if (!OPT[k].includes(f[k])) return json({ error: "선택하지 않은 항목이 있습니다." }, 400);
  try { await notionAddRegister(f); hits.set(ip, now); await notify(f.name, f.dept); return json({ ok: true }); }
  catch (e) { console.error(e.message); return json({ error: "보내지 못했습니다. 잠시 뒤에 다시 시도해 주세요.", ...(req.headers.get("x-dbg") === "1" ? { d: e.message } : {}) }, 502); }
}
