import { notFound } from "next/navigation";
import Link from "next/link";
import lessons from "@/data/lessons.json";
import { MDXComponentsMap } from "@/lessons";
import { LanguageProvider } from "@/context/LanguageContext";
import { LessonLanguageSwitcher } from "@/components/LessonLanguageSwitcher";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params; // ✅ await params

  const currentLesson = lessons.find((l) => l.slug === slug);
  if (!currentLesson) return notFound();

  const LessonComponent = MDXComponentsMap[slug];
  if (!LessonComponent) return notFound();

  // Filter lessons in the same category
  const categoryLessons = lessons
    .filter((l) => l.category_id === currentLesson.category_id)
    .sort((a, b) => a.order - b.order);

  const currentIndex = categoryLessons.findIndex((l) => l.slug === slug);

  const prevLesson = currentIndex > 0 ? categoryLessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex < categoryLessons.length - 1
      ? categoryLessons[currentIndex + 1]
      : null;

  return (
    <LanguageProvider>
      <div className="relative">
        {/* Inline language toggle at top-right */}
        <div className="absolute top-2 right-2 z-10">
          <LessonLanguageSwitcher />
        </div>

        {/* MDX Lesson Content */}
        <div className="mt-8">
          <LessonComponent />
        </div>

        {/* Navigation */}
        <div className="flex justify-between mt-12 border-t pt-6">
          {prevLesson ? (
            <Link
              href={`/lessons/${prevLesson.slug}`}
              className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200"
            >
              ← {prevLesson.title}
            </Link>
          ) : (
            <span />
          )}

          {nextLesson ? (
            <Link
              href={`/lessons/${nextLesson.slug}`}
              className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200"
            >
              {nextLesson.title} →
            </Link>
          ) : (
            <span />
          )}
        </div>
      </div>
    </LanguageProvider>
  );
}
