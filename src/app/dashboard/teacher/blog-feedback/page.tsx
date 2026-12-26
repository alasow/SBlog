import { redirect } from "next/navigation";
import { auth } from "@/lib/auth-helper";
import TeacherDashboardShell from "@/components/TeacherDashboardShell";
import TeacherWorkspaceChrome from "@/components/TeacherWorkspaceChrome";
import BlogFeedbackInbox from "@/components/BlogFeedbackInbox";

export default async function TeacherFeedbackPage() {
  const session = await auth();
  if (!session) redirect("/login");
  if (session.user.role !== "teacher") redirect("/403");
  const name = session.user.fullname || session.user.email;
  return <main className="min-h-screen bg-[#f5f7fc]"><TeacherWorkspaceChrome displayName={name} current="Comments & Feedback" /><TeacherDashboardShell displayName={name} initials={name.split(/[\s@]/).filter(Boolean).slice(0, 2).map(p => p[0].toUpperCase()).join("")}><BlogFeedbackInbox /></TeacherDashboardShell></main>;
}
