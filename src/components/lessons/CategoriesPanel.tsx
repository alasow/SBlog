import Link from "next/link";
import categories from "@/data/categories.json";

export default function CategoriesPanel() {
  return (
    <section className="bg-white border rounded-2xl p-6 md:p-10">
      <h2 className="text-2xl font-bold mb-6">Latest Updates</h2>

      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
        {categories.map(cat => (
          <Link
            key={cat.id}
            href={`/lessons/${cat.id}`}
            className="bg-gray-50 hover:bg-white border rounded-xl p-5 shadow-sm hover:shadow-md transition"
          >
            <h3 className="text-lg font-semibold text-blue-600">{cat.name}</h3>
            <p className="mt-2 text-sm text-gray-600">{cat.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
