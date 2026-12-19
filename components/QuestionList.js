// 나눔 질문: 노션 원래 틀대로 번호(1 도입, 2 관찰·해석 …)를 묶어서 보여 준다.
// 예전 형식(문자열 목록)도 그대로 받는다.
export function groupQuestions(qs = []) {
  const groups = [];
  qs.forEach((x, i) => {
    const it = typeof x === "string" ? { n: i + 1, label: "", q: x } : x;
    const last = groups[groups.length - 1];
    if (last && last.n === it.n) last.items.push(it);
    else groups.push({ n: it.n, items: [it] });
  });
  return groups;
}

export default function QuestionList({ questions, prefix = "Q" }) {
  return (
    <ol className="qlist">
      {groupQuestions(questions).map((g, gi) => (
        <li key={gi}>
          <span className="n">{prefix}{g.n}</span>
          <div className="qitems">
            {g.items.map((it, j) => (
              <p key={j}>{it.label && <b className="qlabel">{it.label}</b>}{it.q}</p>
            ))}
          </div>
        </li>
      ))}
    </ol>
  );
}
