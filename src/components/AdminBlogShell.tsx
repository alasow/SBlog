import LessonBuilderClient from "@/components/LessonBuilderClient";
import categories from "@/data/categories.json";
import lessons from "@/data/lessons.json";

export default function AdminBlogShell({ workspace, children }: { workspace: "blog" | "blog-sites" | "blog-feedback" | "billing"; children: React.ReactNode }) {
  return <LessonBuilderClient initialCourses={categories} initialLessons={lessons} initialRole="admin" initialWorkspace={workspace} workspaceContent={children} />;
}
