import { cookies } from "next/headers";
import GrammarPasswordGate from "../../components/GrammarPasswordGate";

export const metadata = {
  title: "그래마 연습실",
  robots: { index: false, follow: false },
};

export default async function GrammarLayout({ children }) {
  const store = await cookies();
  const ok = store.get("grammar_ok")?.value === "1";
  if (!ok) return <GrammarPasswordGate />;
  return <>{children}</>;
}
