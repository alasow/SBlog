// File: src/app/categories/[slug]/page.tsx
import rawCategories from "@/data/categories.json";
import rawLessons from "@/data/lessons.json";
import type { Category, Lesson } from "@/types";
import { notFound } from "next/navigation";
import Link from "next/link";

const categories = rawCategories as Category[];
const lessons = rawLessons as Lesson[];

type Props = {
  params: {
    slug: string;
  };
};

export async function generateStaticParams() {
  return categories.map((category) => ({
    slug: category.slug,
  }));
}

export default async function CategoryPage({ params }: Props) {
  // Explicitly await the params to satisfy Next.js
  const { slug } = await Promise.resolve(params);

  const category = categories.find((c) => c.slug === slug);
  if (!category) return notFound();

  const lessonsInCategory = lessons
    .filter((l) => l.category_id === category.id)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <div>
      <h1 className="text-3xl font-bold mb-4">{category.name}</h1>
      <p className="mb-6 text-gray-600">{category.description}</p>
      <ul className="space-y-3">
        {lessonsInCategory.map((lesson) => (
          <li key={lesson.id}>
            <Link href={`/lessons/${lesson.slug}`}>
              <div className="p-4 border rounded hover:bg-gray-50 transition">
                <h3 className="text-lg font-semibold">{lesson.title}</h3>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}