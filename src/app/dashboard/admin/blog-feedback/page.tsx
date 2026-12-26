import { redirect } from "next/navigation";
import { auth } from "@/lib/auth-helper";
import AdminBlogShell from "@/components/AdminBlogShell";
import BlogFeedbackInbox from "@/components/BlogFeedbackInbox";
export default async function AdminFeedbackPage() {
  const session = await auth();
  if (!session) redirect("/login");
  if (session.user.role !== "admin") redirect("/403");
  return <AdminBlogShell workspace="blog-feedback"><BlogFeedbackInbox admin /></AdminBlogShell>;
}
