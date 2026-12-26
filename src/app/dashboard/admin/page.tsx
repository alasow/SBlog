import LessonBuilderClient from "@/components/LessonBuilderClient";
import { requirePermission } from "@/lib/requirePermission";
import categories from "@/data/categories.json";
import lessons from "@/data/lessons.json";

export default async function AdminDashboard({ searchParams }: { searchParams: Promise<{ workspace?: string }> }) {
  await requirePermission("dashboard.admin");
  const { workspace } = await searchParams;
  const initialWorkspace = workspace === "courses" || workspace === "users" || workspace === "teachers" || workspace === "roles" || workspace === "permissions" ? workspace : "home";
  return <LessonBuilderClient initialCourses={categories} initialLessons={lessons} initialWorkspace={initialWorkspace} initialRole="admin" />;
}
