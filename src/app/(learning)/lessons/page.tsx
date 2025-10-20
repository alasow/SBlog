"use client";

import Link from "next/link";
import categories from "@/data/categories.json"; // adjust path to your data file

export default function LessonsHome() {
  return (
    <main className="container mx-auto px-6 py-12">
      {/* Page Title */}
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-3">
          All Lesson Categories
        </h1>
        <p className="text-gray-600">
          Browse our topics and start learning right away.
        </p>
      </div>

      {/* Category Grid */}
      {/* <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {categories.map((cat) => (
          <Link
            key={cat.slug}
            href={`/lessons/${cat.slug}`}
            className="group rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-lg"
          >
            <h2 className="mb-2 text-xl font-semibold text-blue-600 group-hover:underline">
              {cat.title}
            </h2>
            <p className="text-gray-600 text-sm">{cat.description}</p>
          </Link>
        ))}
      </div> */}
    </main>
  );
}
