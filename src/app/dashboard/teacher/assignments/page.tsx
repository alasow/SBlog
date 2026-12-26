import { requirePermission } from "@/lib/requirePermission";
import categories from "@/data/categories.json";
import lessons from "@/data/lessons.json";
import TeacherAssignmentsWorkspace from "@/components/TeacherAssignmentsWorkspace";

export default async function TeacherAssignmentsPage() {
  const session = await requirePermission("dashboard.teacher");
  return <TeacherAssignmentsWorkspace
    courses={categories}
    lessons={lessons}
    teacherId={session.user.id}
    displayName={session.user.fullname?.trim() || session.user.email}
  />;
}
