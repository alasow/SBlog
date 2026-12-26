import { redirect } from "next/navigation";
import { auth } from "@/lib/auth-helper";
import AdminBlogShell from "@/components/AdminBlogShell";
import AdminBlogReviewWorkspace from "@/components/AdminBlogReviewWorkspace";

export default async function AdminBlogPage() {
  const session = await auth();
  if (!session) redirect("/login");
  if (session.user.role !== "admin") redirect("/403");
  return <AdminBlogShell workspace="blog"><AdminBlogReviewWorkspace /></AdminBlogShell>;
}
