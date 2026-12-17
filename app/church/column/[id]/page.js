import { notFound } from "next/navigation";
import PostPage from "../../../blog/p/[id]/page";
import { churchColumns } from "../../../../lib/content";

export const revalidate = 86400;
// 미리 만들지 않고, 처음 열릴 때 한 번 만들어 보관한다(빈 목록 = 요청 때마다 다시 그리지 않음)
export async function generateStaticParams() { return []; }
// 「교회 홈페이지」로 체크한 글만 교회 웹에서 열린다
export default async function Col({ params }) {
  const { id } = await params;
  if (!(await churchColumns()).some((x) => x.id === id)) notFound();
  return <PostPage params={Promise.resolve({ id })} church />;
}
