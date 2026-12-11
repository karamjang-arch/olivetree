import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import ChIcon from "../../../components/ChIcon";
import { ALBUMS } from "../../../lib/church";

export default function Photo() {
  return (
    <>
      <Header />
      <main className="cx cx-page" data-sec="life">
        <div className="cx-ph"><small>PHOTO ALBUM</small><h1>포토앨범</h1><p>부서별 사진첩입니다. 누르면 구글 포토 앨범이 열립니다.</p></div>
        <div className="cx-albums">
          {ALBUMS.map((a) => (
            <a key={a.t} href={a.href} target="_blank" rel="noopener" style={{ "--c": a.c }}>
              <span className="top"><ChIcon name="photo" size={54} /></span>
              <span className="bot"><small>PHOTO ALBUM</small><b>{a.t}</b><em>{a.d}</em></span>
            </a>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
