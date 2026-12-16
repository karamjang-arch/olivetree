import Header from "../../components/Header";
import Footer from "../../components/Footer";
import SettleBrowser from "../../components/SettleBrowser";
import { settleAll } from "../../lib/settle";

export const metadata = { title: "정착 · Olive Tree" };

export const revalidate = 86400;

export default async function Settle() {
  const items = (await settleAll({ strict: true })).map(({ id, category, sub, title, summary, verified, church, cover }) => ({ id, category, sub, title, summary, verified, church, cover }));
  return (
    <>
      <Header />
      <main className="wrap sv" data-sec="life">
        <div className="narrow-top sv-ph">
          <small className="church-only">SETTLE IN</small>
          <div className="label blog-only">Settle in</div>
          <h1 className="serif page-title">정착</h1>
          <p className="muted">퍼듀에 새로 오신 분들을 위한 안내입니다.</p>
        </div>
        <div className="sv-body">
        <SettleBrowser items={items} />
        </div>
        <Footer />
      </main>
    </>
  );
}
