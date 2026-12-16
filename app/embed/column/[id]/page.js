import { redirect, notFound } from "next/navigation";
import { churchColumns } from "../../../../lib/content";

export const revalidate = 86400;
// 교회 홈페이지 칼럼으로 체크된 글만 연다
export default async function Col({ params }) {
  const { id } = await params;
  if (!(await churchColumns()).some((x) => x.id === id)) notFound();
  redirect(`/blog/p/${id}`);
}
