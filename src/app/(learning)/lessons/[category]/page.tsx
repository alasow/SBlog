import lessons from "@/data/lessons.json";
import Sidebar from "@/components/Sidebar";
import Link from "next/link";
import { notFound } from "next/navigation";

export default function CategoryPage({
  params,
}: {
  params: { category: string };
}) {
  const { category } = params;

  const categoryLessons = lessons
    .filter((l) => l.category_id === category)
    .sort((a, b) => a.order - b.order);

  if (!categoryLessons.length) return notFound();

  const firstLesson = categoryLessons[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6">

      {/* LEFT SIDEBAR */}
      <aside className="hidden lg:block">
        <div className="sticky top-24 bg-white border rounded-md p-4">
          <Sidebar
            selectedCategory={category}
            activeLesson={firstLesson.slug}
          />
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="bg-white border rounded-md p-6 min-h-[70vh]">
        <h1 className="text-2xl font-bold mb-4">
          {firstLesson.title}
        </h1>

        <article className="prose max-w-none">
          {firstLesson.content}
        </article>

        <div className="mt-6">
          <Link
            href={`/lessons/${category}/${firstLesson.slug}`}
            className="text-blue-600 font-semibold"
          >
            Continue →
          </Link>
        </div>
      </main>

    </div>
  );
}
