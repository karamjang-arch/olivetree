import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import ServeForm from "../../../components/ServeForm";
import { SERVE_LIST, SERVE_OPEN } from "../../../lib/serve";

export const metadata = { title: "사역 신청 · 1인 1사역 · 퍼듀한인장로교회", description: "한 분이 한 사역 이상! 블리스 앙상블 팀원을 모집합니다." };

export default function Serve() {
  const b = SERVE_OPEN.bliss;
  return (
    <>
      <Header />
      <main className="cx cx-page cx-narrow" data-sec="life">
        <div className="cx-ph"><small>SERVE · 주님과 동행하는 2027</small><h1>사역 신청</h1><p>1인 1사역, 한 분이 한 사역 이상! 함께 섬길 자리를 살펴보시고 신청해 주세요.</p></div>
        <section className="sv">
          <img className="sv-poster" src="/church/serve/poster-2027.jpg" alt="1인 1사역, 한 분이 한 사역 이상! 2027 퍼듀교회 사역 안내 포스터" width="1920" height="1080" />
          <h2>2027 섬김의 자리</h2>
          <ul className="sv-list">
            {SERVE_LIST.map((x) => {
              const body = (<><b>{x.t}{x.isNew && <i>NEW</i>}</b>{x.d && <span>{x.d}</span>}<em>신청하기 ↓</em></>);
              return <li key={x.t} className={x.href ? "go" : ""}>{x.href ? <a href={x.href}>{body}</a> : <div>{body}</div>}</li>;
            })}
          </ul>
          <p className="sv-ask">블리스 앙상블은 맨 아래에서 따로 신청하시고, 나머지 사역은 바로 아래 폼 하나로 신청하시면 됩니다.</p>
        </section>
        <section className="sv sv-open" id="apply">
          <div className="sv-head"><i>신청</i><h2>1인 1사역 신청</h2><span>한 분이 한 사역 이상!</span></div>
          <p className="sv-lede">섬기실 사역을 고르고 이름과 연락처를 남겨 주세요. 담당자가 연락을 드립니다.</p>
          <ServeForm ministry="general" />
        </section>
        <section className="sv sv-open" id="bliss">
          <div className="sv-head"><i>모집 중</i><h2>{b.title}</h2><span>{b.sub}</span></div>
          <p className="sv-lede">{b.lede}</p>
          <dl className="sv-facts">{b.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <ServeForm ministry="bliss" name={b.name} />
        </section>
      </main>
      <Footer />
    </>
  );
}
