import TeacherBlogStudio from "@/components/TeacherBlogStudio";
import TeacherDashboardShell from "@/components/TeacherDashboardShell";
import TeacherWorkspaceChrome from "@/components/TeacherWorkspaceChrome";
import { requirePermission } from "@/lib/requirePermission";

export default async function TeacherBlogPage() {
  const session = await requirePermission("dashboard.teacher");
  const displayName = session.user.fullname?.trim() || session.user.email || "Teacher";
  const initials = displayName.split(/[\s@]/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "T";

  return (
    <main className="min-h-[calc(100vh-56px)] bg-[#f5f7fc] text-[#0f172a]">
      <TeacherWorkspaceChrome displayName={displayName} current="Blog Studio" />
      <TeacherDashboardShell displayName={displayName} initials={initials}>
        <TeacherBlogStudio />
      </TeacherDashboardShell>
    </main>
  );
}
