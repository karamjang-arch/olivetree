import { hasNotion, notionSermonMetaAll, notionSermonById } from "../../../../lib/notion";
import { todayKey } from "../../../../lib/content";

// 매일 밤(인디애나 저녁 9시 무렵) Vercel이 부른다: 오늘 날짜 설교에 영상이 없으면 목사님 휴대폰(ntfy)으로 알린다.
// 주일에는 주일설교 페이지 자체가 없을 때도 알린다.
export const dynamic = "force-dynamic";

async function notify(title, message, click) {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) return false;
  const r = await fetch("https://ntfy.sh/", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic, title, message, click, priority: 4, tags: ["warning"] }),
  });
  return r.ok;
}

export async function GET(req) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization") || "";
  const fromCron = (req.headers.get("user-agent") || "").includes("vercel-cron");
  if (secret ? auth !== `Bearer ${secret}` : !fromCron) return new Response("forbidden", { status: 403 });
  if (!hasNotion()) return Response.json({ ok: false, err: "no notion" });

  const day = new URL(req.url).searchParams.get("date") || todayKey();
  const list = (await notionSermonMetaAll()).filter((m) => m.date === day);
  const missing = [];
  for (const m of list) {
    try {
      const s = await notionSermonById(m.id);
      if (!s.video) missing.push(m);
    } catch (e) { console.error("video-check", m.id, e.message); }
  }
  const sunday = new Date(`${day}T12:00:00Z`).getUTCDay() === 0;
  const noSunday = sunday && !list.some((m) => /주일/.test(m.kind));

  const sent = [];
  if (noSunday) sent.push(await notify("주일설교 확인", `${day} 주일설교 페이지가 노션에 아직 없습니다.`, "https://www.notion.so/16fef6b3672f801aaf51cf6b04f0f10a"));
  for (const m of missing) {
    sent.push(await notify("설교 영상 확인", `${day} ${m.kind} 「${m.title}」에 영상이 아직 없습니다.`, `https://www.notion.so/${m.id}`));
  }
  return Response.json({ ok: true, day, checked: list.length, missing: missing.map((m) => m.title), noSunday, sent });
}
