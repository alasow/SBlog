import LessonBuilderClient from "@/components/LessonBuilderClient";
import categories from "@/data/categories.json";
import lessons from "@/data/lessons.json";
import { requirePermission } from "@/lib/requirePermission";

export default async function TeacherLessonBuilderPage() {
  const session = await requirePermission("dashboard.teacher");

  return <LessonBuilderClient initialCourses={categories} initialLessons={lessons} initialWorkspace="courses" initialRole={session.user.role ?? "teacher"} />;
}
