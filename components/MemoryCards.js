import Link from "next/link";
import VerseJump from "./VerseJump";

export default function MemoryCards({ cards }) {
  return (
    <div className="mcards">
      {cards.map((c) => {
        const inner = (
          <>
            <div className="mref">{c.ref}</div>
            <div className="mtext">{c.text}</div>
            <span className="more">{c.id ? "새김D6 자세히 →" : "본문에서 보기 →"}</span>
          </>
        );
        return c.id
          ? <Link key={c.ref} href={`/d6/${c.id}`} prefetch={false} className="card mcard">{inner}</Link>
          : <VerseJump key={c.ref} refText={c.ref} className="card mcard">{inner}</VerseJump>;
      })}
    </div>
  );
}
