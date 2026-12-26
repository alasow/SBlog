import "server-only";
import { pool } from "@/lib/db";
import categories from "@/data/categories.json";
import lessons from "@/data/lessons.json";
import { lessonMdxMap } from "@/lib/lessonMdxMap";

type PublicCourse = { id: number; slug: string; title: string; description: string | null };

const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

export async function getOpenCourses() {
  const { rows } = await pool.query<PublicCourse>(
    "SELECT id, slug, title, description FROM courses WHERE is_paid = false ORDER BY created_at DESC",
  );
  return rows.map((course) => {
    const category = categories.find((item) =>
      [item.id, item.slug, item.name].some((key) => normalize(key) === normalize(course.slug) || normalize(key) === normalize(course.title)),
    );
    const ordered = lessons.filter((lesson) => category && lesson.category_id === category.id && lessonMdxMap[`${category.id}/${lesson.slug}`])
      .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
    const groups = [...new Set(ordered.map((lesson) => lesson.group))];
    ordered.sort((a, b) => groups.indexOf(a.group) - groups.indexOf(b.group) || a.order - b.order);
    return { ...course, categoryId: category?.id ?? "", lessons: ordered };
  });
}
