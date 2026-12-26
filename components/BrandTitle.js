"use client";
import { useEffect } from "react";
import { brandTitle } from "../lib/brand";

// 같은 화면을 교회 주소와 블로그가 함께 쓰므로, 탭 이름 뒤의 이름은 지금 보고 있는 쪽에 맞춰 붙인다
export default function BrandTitle() {
  useEffect(() => {
    const root = document.documentElement;
    const fix = () => { const t = brandTitle(document.title, root.classList.contains("church")); if (t !== document.title) document.title = t; };
    fix();
    const mo = new MutationObserver(fix);
    mo.observe(document.head, { childList: true, subtree: true, characterData: true });
    mo.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);
  return null;
}
