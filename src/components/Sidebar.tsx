// src/components/Sidebar.tsx
"use client";
import Link from "next/link";
import categories from "@/data/categories.json";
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
    <div className="w-full">
      {selectedCategory ? (
        <>
          <h3 className="text-lg font-semibold mb-2">Lessons</h3>
          {Object.entries(groupedLessons).map(([groupName, lessons]) => (
            <div key={groupName} className="mb-4">
              <h4 className="font-semibold">{groupName}:</h4>
              <ul className="ml-4 space-y-1">
                {lessons.map((lesson) => (
                  <li key={lesson.id}>
                    <Link
                      href={`/lessons/${lesson.slug}`}
                      className="text-gray-700 hover:underline"
                    >
                      {lesson.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {filteredLessons.length === 0 && (
            <p>No lessons in this category.</p>
          )}
        </>
      ) : (
        <p className="text-gray-500">Select a category to view lessons.</p>
      )}
    </div>
  );
}
