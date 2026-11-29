import LessonBuilderClient from "@/components/LessonBuilderClient";
import { requirePermission } from "@/lib/requirePermission";
import categories from "@/data/categories.json";
import lessons from "@/data/lessons.json";

export default async function LessonBuilderPage() {
  await requirePermission("dashboard.admin");

  return <LessonBuilderClient initialCourses={categories} initialLessons={lessons} initialWorkspace="courses" />;
}
