import SettleDetail from "../../../../components/SettleDetail";

export const metadata = { robots: { index: false } };
export const revalidate = 86400;

export default async function SettleEmbedItem({ params }) {
  const { id } = await params;
  return <SettleDetail id={id} base="/embed/settle" embed />;
}
