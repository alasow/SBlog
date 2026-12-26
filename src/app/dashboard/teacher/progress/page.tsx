import { requirePermission } from "@/lib/requirePermission";
import categories from "@/data/categories.json";
import lessons from "@/data/lessons.json";
import TeacherProgressWorkspace from "@/components/TeacherProgressWorkspace";

export default async function TeacherProgressPage() {
  const session = await requirePermission("dashboard.teacher");
  return (
    <TeacherProgressWorkspace
      courses={categories}
      lessons={lessons}
      displayName={session.user.fullname?.trim() || session.user.email}
    />
  );
}
