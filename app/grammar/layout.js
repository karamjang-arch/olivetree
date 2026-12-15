import { cookies } from "next/headers";
import GrammarPasswordGate from "../../components/GrammarPasswordGate";

export const metadata = {
  title: "Grammar in Use",
  robots: { index: false, follow: false },
};

export default async function GrammarLayout({ children }) {
  const store = await cookies();
  const ok = store.get("grammar_ok")?.value === "1";
  if (!ok) return <GrammarPasswordGate />;
  return <>{children}</>;
}
