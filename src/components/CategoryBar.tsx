"use client";
import { useState } from "react";
import categories from "@/data/categories.json";
import type { Category } from "@/types";

interface CategoryBarProps {
  onSelect?: (categoryId: string | null) => void;
}

export default function CategoryBar({ onSelect }: CategoryBarProps) {
  const [sel, setSel] = useState<string | null>(null);
  const handle = (id: string) => {
    const newSel = sel === id ? null : id;
    setSel(newSel);
    onSelect?.(newSel);
  };
  return (
    <nav className="bg-white border-b px-6 py-2 overflow-x-auto whitespace-nowrap">
      {categories.map((cat) => (
        <button
          key={cat.id}
          onClick={() => handle(cat.id)}
          className={`inline-block px-4 py-1 mr-3 text-sm rounded ${
            sel === cat.id
              ? "bg-blue-600 text-white"
              : "text-blue-600 hover:bg-blue-100"
          }`}
        >
          {cat.name}
        </button>
      ))}
    </nav>
  );
}
