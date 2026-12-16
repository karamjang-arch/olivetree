import Header from "../../../components/Header";
import SettleDetail from "../../../components/SettleDetail";

export const revalidate = 86400;

export default async function SettlePage({ params }) {
  const { id } = await params;
  return (
    <>
      <Header />
      <SettleDetail id={id} />
    </>
  );
}
