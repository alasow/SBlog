// app/(main)/categories/page.tsx

import rawCategories from "@/data/categories.json";
import Link from "next/link";
import type { Category } from "@/types";

const categories = rawCategories as Category[];

export default function CategoriesPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">All Categories</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {categories.map((cat) => (
          <Link key={cat.id} href={`/categories/${cat.slug}`}>
            <div className="p-4 border rounded hover:bg-gray-50 transition">
              <h2 className="text-xl font-semibold">{cat.name}</h2>
              <p className="text-gray-600">{cat.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
