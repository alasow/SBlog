"use client";
import { useState } from "react";
import Link from "next/link";
import categories from "@/data/categories.json";
import lessons from "@/data/lessons.json";
import lessonsJson from "@/data/lessons.json";
type Lesson = {
  id: string;
  title: string;
  slug: string;
  category_id: string;
  group: string;
};

export default function Sidebar() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
const lessons = lessonsJson as unknown as Lesson[];
  // Filter lessons for selected category
  const filteredLessons = selectedCategory
    ? (lessons as Lesson[]).filter((l) => l.category_id === selectedCategory)
    : [];

  // Group lessons by 'group' field
  const groupedLessons = filteredLessons.reduce<Record<string, Lesson[]>>(
    (acc, lesson) => {
      if (!acc[lesson.group]) acc[lesson.group] = [];
      acc[lesson.group].push(lesson);
      return acc;
    },
    {}
  );

  return (
    <aside className="w-64 p-4 border-r h-screen overflow-y-auto bg-white">
      <h2 className="text-xl font-semibold mb-2">Categories</h2>
      <ul className="mb-6">
        {categories.map((cat) => (
          <li key={cat.id}>
            <button
              onClick={() => setSelectedCategory(cat.id)}
              className={`text-left w-full hover:underline text-blue-600 ${
                selectedCategory === cat.id ? "font-bold" : ""
              }`}
            >
              {cat.name}
            </button>
          </li>
        ))}
      </ul>

      {selectedCategory && (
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
          {filteredLessons.length === 0 && <p>No lessons in this category.</p>}
        </>
      )}
    </aside>
  );
}
