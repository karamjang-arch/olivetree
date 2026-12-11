import { ChurchMark } from "../../components/ChurchChrome";
export const metadata = { title: "퍼듀한인장로교회", description: "예수님의 말씀이 우리의 삶을 빚는 공동체, 퍼듀한인장로교회입니다.", robots: { index: false, follow: false } };
export default function L({ children }) { return (<><ChurchMark />{children}</>); }
