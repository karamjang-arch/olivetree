export const dynamic = "force-dynamic";
// 블로그가 쓰는 노션 연결 이름(연결 추가할 때 찾을 이름)
export async function GET() {
  const r = await fetch("https://api.notion.com/v1/users/me", { headers: { Authorization: `Bearer ${process.env.NOTION_TOKEN}`, "Notion-Version": "2022-06-28" }, cache: "no-store" });
  const j = await r.json();
  return Response.json({ name: j.name || j.bot?.workspace_name || null });
}
