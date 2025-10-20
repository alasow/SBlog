// src/components/Sidebar.tsx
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
    <div className="w-full bg-white  p-4 ">
      {selectedCategory ? (
        <>
          <h3 className="text-lg font-semibold mb-2">Lessons</h3>
          {Object.entries(groupedLessons).map(([groupName, lessons]) => (
            <div key={groupName} className="mb-4">
              <h4 className="font-semibold">{groupName}:</h4>
<ul className="w-full">
  {lessons.map((lesson) => {
    const isActive = lesson.slug === currentSlug;
    return (
      <li
        key={lesson.id}
        className={`border-b border-gray-200 last:border-none ${
          isActive ? "bg-green-50" : ""
        }`}
      >
        <Link
          href={`/lessons/${lesson.slug}`}
          className={`flex items-center w-full px-4 py-2 transition-all duration-150 ${
            isActive
              ? "border-l-4 border-green-500 font-semibold text-green-900 bg-green-50"
              : "hover:bg-gray-50 text-gray-800"
          }`}
        >
          <span className="flex-1">{lesson.title}</span>
        </Link>
      </li>
    );
  })}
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
