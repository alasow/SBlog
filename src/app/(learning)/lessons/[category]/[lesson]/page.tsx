import lessons from "@/data/lessons.json";
import Sidebar from "@/components/Sidebar";
import { notFound } from "next/navigation";
import Link from "next/link";

<<<<<<< HEAD
export default function LessonPage({
=======
export default async function LessonPage({
>>>>>>> 1679f71 (Fix async params handling for lessons dynamic routes)
  params,
}: {
  params: { category: string; lesson: string };
}) {
  const { category, lesson } = params;

  const categoryLessons = lessons
    .filter((l) => l.category_id === category)
    .sort((a, b) => a.order - b.order);

  const currentLesson = categoryLessons.find(
    (l) => l.slug === lesson
  );

  if (!currentLesson) return notFound();

  const index = categoryLessons.findIndex(l => l.slug === lesson);
  const prev = categoryLessons[index - 1];
  const next = categoryLessons[index + 1];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6">

      {/* LEFT SIDEBAR */}
      <aside className="hidden lg:block">
        <div className="sticky top-24 bg-white border rounded-md p-4">
          <Sidebar
            selectedCategory={category}
            activeLesson={lesson}
          />
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="bg-white border rounded-md p-6 min-h-[70vh]">
        <h1 className="text-2xl font-bold mb-4">
          {currentLesson.title}
        </h1>

        <article className="prose max-w-none">
          {currentLesson.content}
        </article>

        <div className="mt-10 flex justify-between border-t pt-6">
          {prev ? (
            <Link href={`/lessons/${category}/${prev.slug}`}>
              ← {prev.title}
            </Link>
          ) : <span />}

          {next && (
            <Link href={`/lessons/${category}/${next.slug}`}>
              {next.title} →
            </Link>
          )}
        </div>
      </main>

    </div>
  );
}
