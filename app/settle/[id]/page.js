import { settleGet } from "../../../lib/settle";
import Header from "../../../components/Header";
import SettleDetail from "../../../components/SettleDetail";

export const revalidate = 86400;
// 미리 만들지 않고, 처음 열릴 때 한 번 만들어 보관한다(빈 목록 = 요청 때마다 다시 그리지 않음)
export async function generateStaticParams() { return []; }

export async function generateMetadata({ params }) {
  const x = await settleGet((await params).id);
  return x ? { title: x.title, description: x.summary } : {};
}

export default async function SettlePage({ params }) {
  const { id } = await params;
  return (
    <>
      <Header />
      <SettleDetail id={id} />
    </>
  );
}
