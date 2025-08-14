import { notFound } from "next/navigation";
import Link from "next/link";
import LessonContentClient from "@/components/LessonContentClient";
import lessons from "@/data/lessons.json";

interface LessonData {
  slug: string;
  title: string;
  description: string;
  content: string;
  toc?: Array<{ level: number; id: string; text: string }>;
}

export default async function LessonPage({ params }: { params: { slug: string } }) {
  try {
    const { slug } = await Promise.resolve(params);

    // Find current lesson
    const currentLesson = lessons.find((l) => l.slug === slug);
    if (!currentLesson) throw new Error("Lesson not found");

    // Filter lessons in same category
    const sameCategoryLessons = lessons.filter(
      (l) => l.category_id === currentLesson.category_id
    );

    // Find current index within same category
    const currentIndex = sameCategoryLessons.findIndex((l) => l.slug === slug);
    const prevLesson =
      currentIndex > 0 ? sameCategoryLessons[currentIndex - 1] : null;
    const nextLesson =
      currentIndex < sameCategoryLessons.length - 1
        ? sameCategoryLessons[currentIndex + 1]
        : null;

    // Fetch lesson data
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/lessons/${slug}`, {
      cache: "no-store",
    });
    if (!res.ok) throw new Error("Failed to fetch");

    const lesson = (await res.json()) as LessonData;

    // Reusable navigation bar
    const NavBar = () => (
      <div className="flex justify-between items-center bg-gray-50 p-4 rounded-lg shadow mb-6">
        {prevLesson ? (
          <Link
            href={`/lessons/${prevLesson.slug}`}
            className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300"
          >
            ← {prevLesson.title}
          </Link>
        ) : (
          <div />
        )}
        {nextLesson ? (
          <Link
            href={`/lessons/${nextLesson.slug}`}
            className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300"
          >
            {nextLesson.title} →
          </Link>
        ) : (
          <div />
        )}
      </div>
    );

    return (
      <div className="px-8 py-6">
        {/* Top Navigation */}
        <NavBar />

        {/* Lesson Content */}
        <LessonContentClient lesson={lesson} />

        {/* Bottom Navigation */}
        <div className="mt-6">
          <NavBar />
        </div>
      </div>
    );
  } catch (err) {
    console.error("Lesson load failed:", err);
    return notFound();
  }
}
