import { ChurchMark } from "../../components/ChurchChrome";
export const metadata = { metadataBase: new URL("https://www.purduekoreanchurch.org"), title: "퍼듀한인장로교회", description: "예수님의 말씀이 우리의 삶을 빚는 공동체, 퍼듀한인장로교회입니다.", openGraph: { title: "퍼듀한인장로교회", description: "예수님의 말씀이 우리의 삶을 빚는 공동체, 퍼듀한인장로교회입니다.", images: [{ url: "/church/og.jpg", width: 1200, height: 630 }], siteName: "퍼듀한인장로교회", locale: "ko_KR", type: "website" } };
export default function L({ children }) { return (<><ChurchMark />{children}</>); }
