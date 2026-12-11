import ChIcon from "../../../components/ChIcon";
import { LINKS } from "../../../lib/church";

export const metadata = { title: "바로가기", robots: { index: false, follow: false } };

export default function Links() {
  return (
    <div className="ch-wrap">
      <div className="ch-links">
        {LINKS.map((l) => (
          <a key={l.t} href={l.href} target={l.href.startsWith("http") ? "_blank" : "_top"} rel="noopener" className="ch-link" style={{ "--c": l.c }}>
            <span className="ic"><ChIcon name={l.i} /></span>
            <span className="tx"><small>{l.k}</small><b>{l.t}</b><em>{l.d}</em></span>
          </a>
        ))}
      </div>
    </div>
  );
}
