import DayView from "../../../components/DayView";

export const revalidate = 86400;
// 배포 때 미리 만들지 않고 처음 열릴 때 만든다(날짜 화면 수백 개를 한꺼번에 만들면 노션 요청 제한에 걸려 배포가 실패한다)
export async function generateStaticParams() { return []; }
export default async function Page({ params }) {
  const { date } = await params;
  return <DayView date={date} />;
}
