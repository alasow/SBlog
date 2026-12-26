import { redirect } from "next/navigation";
import { auth } from "@/lib/auth-helper";
import { listBlogSites } from "@/lib/server/blogSiteStore";
import TeacherBlogStudio from "@/components/TeacherBlogStudio";

export default async function BloggerStudio() {
  const session = await auth();
  if (!session) redirect("/login");
  if (session.user.role !== "blogger") redirect("/403");
  if (!(await listBlogSites(session.user.id)).some((site) => site.status === "approved")) redirect("/dashboard/blogger");
  return <TeacherBlogStudio />;
}
