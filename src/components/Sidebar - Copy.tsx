"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import lessonsJson from "@/data/lessons.json";

type Lesson = {
  id: string;
  title: string;
  slug: string;
  category_id: string;
  group: string;
};

type SidebarProps = {
  selectedCategory: string | null;
};

export default function Sidebar({ selectedCategory }: SidebarProps) {
  const pathname = usePathname();
  const currentSlug = pathname.startsWith("/lessons/")
    ? pathname.replace("/lessons/", "")
    : null;

  const lessons = lessonsJson as Lesson[];

  const filteredLessons = selectedCategory
    ? lessons.filter((l) => l.category_id === selectedCategory)
    : [];

  const groupedLessons = filteredLessons.reduce<Record<string, Lesson[]>>(
    (acc, lesson) => {
      if (!acc[lesson.group]) acc[lesson.group] = [];
      acc[lesson.group].push(lesson);
      return acc;
    },
    {}
  );

  return (
    <aside className="sticky top-4 bg-white border border-gray-200/60 shadow-sm shadow-gray-200/70 rounded-md overflow-hidden max-h-[calc(100vh-2rem)] flex flex-col">
      {/* 🔹 Banner / Header Image */}
      <div
        className="relative h-28 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('/images/sidebar-bg.jpg')", // 🔸 change path to your preferred image
        }}
      >
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="absolute bottom-2 left-3 text-white font-semibold text-lg drop-shadow-md">
          Sarmad Lessons
        </div>
      </div>

      {/* 🔹 Scrollable Lesson Nav */}
      <nav className="overflow-y-auto flex-1 p-3">
        {selectedCategory ? (
          <>
            {Object.entries(groupedLessons).map(([groupName, lessons]) => (
              <div key={groupName} className="mb-5">
                <h4 className="uppercase tracking-wide text-xs font-semibold text-gray-500 border-b border-gray-200 pb-1 mb-2">
                  {groupName}
                </h4>
                <ul className="text-sm">
                  {lessons.map((lesson) => {
                    const isActive = lesson.slug === currentSlug;
                    return (
                      <li key={lesson.id}>
                        <Link
                          href={`/lessons/${lesson.slug}`}
                          className={`block w-full px-3 py-1.5 border-l-4 transition-colors ${
                            isActive
                              ? "border-green-500 bg-green-50 font-semibold text-green-800"
                              : "border-transparent hover:bg-gray-50 text-gray-800"
                          }`}
                        >
                          {lesson.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}

            {filteredLessons.length === 0 && (
              <p className="text-gray-500 text-sm italic">
                No lessons in this category.
              </p>
            )}
          </>
        ) : (
          <p className="text-gray-500 italic text-sm">
            Select a category to view lessons.
          </p>
        )}
      </nav>

      {/* 🔹 Bottom “Selected Reading” Links */}
      <div className="border-t border-gray-200 bg-gray-50 px-3 py-2 text-sm">
        <h5 className="font-semibold text-gray-700 mb-2">Selected Reading</h5>
        <ul className="space-y-1">
          <li>
            <a
              href="/developers_best_practices"
              target="_blank"
              className="text-blue-600 hover:underline"
            >
              Developer’s Best Practices
            </a>
          </li>
          <li>
            <a
              href="/resume-builder"
              target="_blank"
              className="text-blue-600 hover:underline"
            >
              AI Resume Builder
            </a>
          </li>
          <li>
            <a
              href="/questions_and_answers"
              target="_blank"
              className="text-blue-600 hover:underline"
            >
              Questions & Answers
            </a>
          </li>
        </ul>
      </div>
    </aside>
  );
}
