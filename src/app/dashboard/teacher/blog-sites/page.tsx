import { redirect } from "next/navigation";
import { auth } from "@/lib/auth-helper";
import TeacherDashboardShell from "@/components/TeacherDashboardShell";
import TeacherWorkspaceChrome from "@/components/TeacherWorkspaceChrome";
import BlogSitesWorkspace from "@/components/BlogSitesWorkspace";

export default async function TeacherBlogSitesPage() {
  const session = await auth();
  if (!session) redirect("/login");
  if (session.user.role !== "teacher") redirect("/403");
  const name = session.user.fullname || session.user.email;
  return <main className="min-h-screen bg-[#f5f7fc]"><TeacherWorkspaceChrome displayName={name} current="My blog site" />
    <TeacherDashboardShell displayName={name} initials={name.split(/[\s@]/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join("")}>
      <BlogSitesWorkspace studioHref="/dashboard/teacher/blog" />
    </TeacherDashboardShell></main>;
}
