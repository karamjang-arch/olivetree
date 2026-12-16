import DayView from "../components/DayView";
import { todayKey } from "../lib/content";

export const revalidate = 1800;
export default function Home() {
  return <DayView date={todayKey()} home />;
}
