import TeacherCurriculumWorkspace from "@/components/TeacherCurriculumWorkspace";
import categories from "@/data/categories.json";
import lessons from "@/data/lessons.json";
import { requirePermission } from "@/lib/requirePermission";

export default async function TeacherCurriculumPage() {
  const session = await requirePermission("dashboard.teacher");
  return (
    <TeacherCurriculumWorkspace
      courses={categories}
      lessons={lessons}
      displayName={session.user.fullname?.trim() || session.user.email}
    />
  );
}
