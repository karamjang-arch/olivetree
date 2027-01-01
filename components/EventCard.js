import Link from "next/link";
import { applyOpen } from "../lib/apply";

const md = (k) => `${Number(k.slice(5, 7))}.${Number(k.slice(8, 10))}`;
const DOW = ["일", "월", "화", "수", "목", "금", "토"];
const dow = (k) => DOW[new Date(k + "T12:00:00Z").getUTCDay()];
export const when = (e) => e.end && e.end !== e.start ? `${md(e.start)}(${dow(e.start)}) – ${md(e.end)}(${dow(e.end)})` : `${md(e.start)}(${dow(e.start)})`;

export default function EventCard({ e, today }) {
  const past = e.end < today;
  const days = Math.round((new Date(e.start) - new Date(today)) / 864e5);
  const badge = past ? "지난 행사" : e.start <= today ? "진행 중" : days <= 14 ? `D-${days}` : "이번 달";
  return (
    <Link href={`/events/${e.id}`} className={`ev-card${past ? " past" : ""}`}>
      <div className="ev-img">
        {e.cover ? <img src={`/api/cover/${e.id}`} alt="" loading="lazy" /> : e.poster ? <img src={`/api/poster/${e.id}?v=${e.v}`} alt="" loading="lazy" /> : <div className="ev-ph"><span>{e.title.slice(0, 2)}</span></div>}
        <em className={`ev-badge${past ? " gray" : ""}`}>{badge}</em>
        {applyOpen(e, today) && <em className="ev-badge ev-open">신청 중</em>}
      </div>
      <div className="ev-tx">
        <small>{when(e)}{e.cats[0] ? ` · ${e.cats[0]}` : ""}</small>
        <b>{e.title}</b>
      </div>
    </Link>
  );
}
