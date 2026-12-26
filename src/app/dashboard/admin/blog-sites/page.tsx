import { redirect } from "next/navigation";
import { auth } from "@/lib/auth-helper";
import AdminBlogShell from "@/components/AdminBlogShell";
import BlogSitesWorkspace from "@/components/BlogSitesWorkspace";
import BloggerAccountManager from "@/components/BloggerAccountManager";

export default async function AdminBlogSitesPage() {
  const session = await auth();
  if (!session) redirect("/login");
  if (session.user.role !== "admin") redirect("/403");
  return <AdminBlogShell workspace="blog-sites"><BloggerAccountManager /><BlogSitesWorkspace admin /></AdminBlogShell>;
}
