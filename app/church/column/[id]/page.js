import { notFound } from "next/navigation";
import PostPage from "../../../blog/p/[id]/page";
import { churchColumns } from "../../../../lib/content";

export const revalidate = 86400;
// 「교회 홈페이지」로 체크한 글만 교회 웹에서 열린다
export default async function Col({ params }) {
  const { id } = await params;
  if (!(await churchColumns()).some((x) => x.id === id)) notFound();
  return <PostPage params={Promise.resolve({ id })} church />;
}
