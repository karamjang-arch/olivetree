"use client";
// 가로·세로 사진이 섞여도 자르지 않고 줄마다 높이를 맞춘다: 사진 비율만큼 너비를 나눠 갖는다
export default function IeumPhotos({ srcs, alt }) {
  const fit = (el) => {
    if (!el?.naturalWidth) return;
    const r = el.naturalWidth / el.naturalHeight;
    el.parentElement.style.flex = `${r} 1 ${Math.round(r * 190)}px`;
    el.parentElement.style.aspectRatio = String(r);
  };
  return (
    <div className="ie-gal">
      {srcs.map((s) => <span key={s}><img ref={(el) => { if (el?.complete) fit(el); }} src={s} alt={alt} loading="lazy" onLoad={(e) => fit(e.currentTarget)} /></span>)}
    </div>
  );
}
