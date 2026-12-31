import sharp from "sharp";
import { hasNotion, notionAddIeum, IEUM_SCOPES, IEUM_DB } from "../../../lib/notion";

const hits = new Map();
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });
const MAX_PHOTOS = 3, MAX_BYTES = 4 * 1024 * 1024; // Vercel 요청 한도(4.5MB) 안쪽. 화면에서 미리 줄여 보낸다

// 새 글이 오면 목사님 휴대폰 알림(ntfy). 내용은 보내지 않고 무엇이 왔는지만.
async function notify(name, parts) {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) return;
  try {
    await fetch("https://ntfy.sh/", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic, title: "이음: 새 소식 접수", message: `${name} · ${parts.join(" · ")}`, click: `https://www.notion.so/${IEUM_DB}`, priority: 4 }),
      signal: AbortSignal.timeout(3000) });
  } catch {}
}

const year = (v) => { const n = Number(v); return Number.isInteger(n) && n >= 1960 && n <= new Date().getFullYear() + 1 ? n : null; };

export async function POST(req) {
  if (!hasNotion()) return json({ error: "지금은 접수할 수 없습니다." }, 503);
  let b; try { b = await req.formData(); } catch { return json({ error: "잘못된 요청입니다. 사진이 너무 크면 장수를 줄여 주세요." }, 400); }
  const s = (k, max) => String(b.get(k) || "").trim().slice(0, max);
  if (s("website", 10)) return json({ ok: true }); // 자동 입력 방지
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "x";
  const now = Date.now(); if (now - (hits.get(ip) || 0) < 20000) return json({ error: "잠시 뒤에 다시 보내 주세요." }, 429);
  const email = s("email", 120);
  const f = {
    name: s("name", 80), from: year(b.get("from")), to: year(b.get("to")), group: s("group", 200),
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : "", phone: s("phone", 40),
    news: s("news", 4000), prayer: s("prayer", 4000), story: s("story", 8000), praise: s("praise", 4000),
    scope: IEUM_SCOPES.includes(b.get("scope")) ? b.get("scope") : "목회자만",
    subscribe: b.get("subscribe") === "1",
  };
  if (!f.name) return json({ error: "성함을 적어 주세요." }, 400);
  if (email && !f.email) return json({ error: "이메일 주소를 다시 확인해 주세요." }, 400);
  if (f.subscribe && !f.email) return json({ error: "소식지를 받으실 이메일을 적어 주세요." }, 400);
  if (b.get("agree") !== "1") return json({ error: "안내를 읽고 동의에 체크해 주세요." }, 400);
  const raw = b.getAll("photos").filter((x) => x && typeof x === "object" && x.size > 0).slice(0, MAX_PHOTOS);
  if (!f.subscribe && !f.news && !f.prayer && !f.story && !f.praise && !raw.length) return json({ error: "나누실 내용을 하나 이상 적어 주세요." }, 400);
  if (raw.reduce((n, x) => n + x.size, 0) > MAX_BYTES) return json({ error: "사진 용량이 큽니다. 장수를 줄여 주세요." }, 400);
  try {
    const photos = [];
    for (const [i, x] of raw.entries()) {
      // 그림이 아닌 파일은 여기서 걸러지고, 위치 정보 같은 사진 속 부가 정보도 지워진다
      const buf = await sharp(Buffer.from(await x.arrayBuffer()), { failOn: "none" }).rotate().resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 86 }).toBuffer();
      photos.push({ buf, name: `ieum-${i + 1}.jpg`, type: "image/jpeg" });
    }
    await notionAddIeum(f, photos);
    hits.set(ip, now);
    const parts = [f.news && "근황", f.prayer && "기도제목", f.story && "이야기", f.praise && "칭찬", photos.length && `사진 ${photos.length}장`, f.subscribe && "구독 신청"].filter(Boolean);
    await notify(f.name, parts);
    return json({ ok: true });
  } catch (e) { console.error(e.message); return json({ error: "보내지 못했습니다. 잠시 뒤에 다시 시도해 주세요." }, 502); }
}
