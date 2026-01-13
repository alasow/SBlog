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
  order: number; // ✅ ADD THIS
};


type SidebarProps = {
  selectedCategory: string;
  activeLesson?: string;
};

export default function Sidebar({
  selectedCategory,
  activeLesson,
}: SidebarProps) {
  const lessons = lessonsJson as Lesson[];

  const filteredLessons = lessons
    .filter((l) => l.category_id === selectedCategory)
    .sort((a, b) => a.order - b.order);

  const groupedLessons = filteredLessons.reduce<Record<string, Lesson[]>>(
    (acc, lesson) => {
      if (!acc[lesson.group]) acc[lesson.group] = [];
      acc[lesson.group].push(lesson);
      return acc;
    },
    {}
  );

  if (!filteredLessons.length) {
    return <p className="text-gray-500">No lessons found.</p>;
  }

  return (
    <div className="w-full bg-white p-2">
      <h3 className="text-lg font-semibold mb-3">Lessons</h3>

      {Object.entries(groupedLessons).map(([group, lessons]) => (
        <div key={group} className="mb-4">
          <h4 className="text-sm font-semibold text-gray-600 mb-1">
            {group}
          </h4>

          <ul className="space-y-1">
            {lessons.map((lesson) => {
              const isActive = lesson.slug === activeLesson;

              return (
                <li key={lesson.id}>
                  <Link
                    href={`/lessons/${selectedCategory}/${lesson.slug}`}
                    className={`block px-3 py-2 rounded-md text-sm transition ${
                      isActive
                        ? "bg-green-100 text-green-800 font-semibold"
                        : "hover:bg-gray-100 text-gray-700"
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
    </div>
  );
}
