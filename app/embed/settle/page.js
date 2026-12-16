import SettleBrowser from "../../../components/SettleBrowser";
import { settleAll } from "../../../lib/settle";

// 교회 홈페이지(구글 사이트)에 끼워 넣는 정착 안내: 상단 메뉴와 꼬리말 없이 내용만
export const metadata = { title: "정착 · Olive Tree", robots: { index: false } };
export const revalidate = 86400;

export default async function SettleEmbed() {
  const items = (await settleAll({ strict: true })).map(({ id, category, sub, title, summary, verified, church, cover }) => ({ id, category, sub, title, summary, verified, church, cover }));
  return (
    <main className="wrap embed">
      <SettleBrowser items={items} base="/embed/settle" />
    </main>
  );
}
