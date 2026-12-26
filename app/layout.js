import "./globals.css";
import { Suspense } from "react";
import NavProgress from "../components/NavProgress";
import BrandTitle from "../components/BrandTitle";

export const metadata = {
  metadataBase: new URL("https://o-live-tree.vercel.app"),
  title: "Olive Tree · Our Daily Bread",
  description: "오늘의 말씀과 설교, 성경 통독, 가스펠, 정착 안내",
  openGraph: {
    title: "Olive Tree · Our Daily Bread",
    description: "오늘의 말씀과 설교, 성경 통독, 가스펠, 정착 안내",
    url: "https://o-live-tree.vercel.app",
    siteName: "Olive Tree",
    locale: "ko_KR",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "(function(){var d=document.documentElement;try{if(window.self!==window.top)d.classList.add('in-frame')}catch(e){d.classList.add('in-frame')}var h=location.hostname,p=location.pathname,c=false;if(!/vercel\\.app$|localhost|127\\.0/.test(h))c=true;else{try{if(p.indexOf('/church')===0)sessionStorage.setItem('ch','1');else if(p==='/'||p==='/blog')sessionStorage.removeItem('ch');c=sessionStorage.getItem('ch')==='1'}catch(e){c=p.indexOf('/church')===0}}if(c)d.classList.add('church')})()" }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400&family=Great+Vibes&family=Nanum+Brush+Script&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" />
      </head>
      <body>
        <Suspense fallback={null}><NavProgress /></Suspense>
        <BrandTitle />
        {children}
      </body>
    </html>
  );
}
