import Link from "next/link";

export default function GrammarNav() {
  return (
    <header className="gr-topbar">
      <div className="wrap gr-topbar-inner">
        <Link href="/grammar" className="gr-topbar-brand">Grammar in Use</Link>
        <nav className="gr-topbar-nav">
          <Link href="/grammar/units">Units</Link>
          <Link href="/grammar/expressions">Expr</Link>
          <Link href="/grammar/search">Search</Link>
          <Link href="/grammar/kids">Kids</Link>
        </nav>
      </div>
    </header>
  );
}
