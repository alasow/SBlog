import lessons from "@/data/lessons.json";
import { redirect, notFound } from "next/navigation";
import categories from "@/data/categories.json";

type Lesson = (typeof lessons)[number];

function sortLikeSidebar(categoryLessons: Lesson[]) {
  const groupOrder = new Map<string, number>();

  for (const lesson of [...categoryLessons].sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order;
    return a.title.localeCompare(b.title);
  })) {
    if (!groupOrder.has(lesson.group)) {
      groupOrder.set(lesson.group, groupOrder.size);
    }
  }

  return [...categoryLessons].sort((a, b) => {
    const groupCompare = (groupOrder.get(a.group) ?? 0) - (groupOrder.get(b.group) ?? 0);
    if (groupCompare !== 0) return groupCompare;
    if (a.order !== b.order) return a.order - b.order;
    return a.title.localeCompare(b.title);
  });
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;

  const categoryLessons = lessons.filter((l) => l.category_id === category);
  const orderedLessons = sortLikeSidebar(categoryLessons);

  if (!orderedLessons.length) {
    notFound();
  }

  const course = categories.find((item) => item.id === category || item.slug === category);
  if (course) redirect(`/courses/${course.slug}`);
  redirect(`/lessons/${category}/${orderedLessons[0].slug}`);
}
