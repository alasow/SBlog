import { redirect } from "next/navigation";
import { auth } from "@/lib/auth-helper";
import StudentAssignmentsWorkspace from "@/components/StudentAssignmentsWorkspace";

export default async function StudentAssignmentsPage() {
  const session = await auth();
  if (!session) redirect("/login");
  if (session.user.role !== "student") redirect(session.user.role === "admin" ? "/dashboard/admin" : "/dashboard/teacher");
  if (!session.user.profileComplete) redirect("/complete-profile");
  return <StudentAssignmentsWorkspace learnerId={session.user.id} displayName={session.user.fullname?.trim() || session.user.email} />;
}
