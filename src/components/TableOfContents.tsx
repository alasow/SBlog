"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

interface TocItem {
  id: string;
  label: string;
}

interface TableOfContentsProps {
  items: TocItem[];
}

export default function TableOfContents({ items }: TableOfContentsProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="mb-6">
      {/* Collapsible header button */}
      <button
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full flex items-center justify-between px-5 py-3
                   bg-white dark:bg-gray-900 border-l-[4px] border-[#007ac8]
                   shadow-[0_2px_8px_-1px_rgba(26,26,26,0.2)] rounded-md
                   text-left font-semibold text-gray-800 dark:text-gray-100
                   transition-all duration-300 hover:shadow-lg focus:outline-none"
      >
        <span>📑 Table of Contents</span>
        <span
          className="w-8 h-8 flex items-center justify-center rounded-full 
                     bg-[#007ac8] text-white shadow-md hover:bg-[#006bb0] 
                     transition-all duration-200"
        >
          {expanded ? (
            <ChevronUp className="w-5 h-5" />
          ) : (
            <ChevronDown className="w-5 h-5" />
          )}
        </span>
      </button>

      {/* Collapsible content area */}
      <div
        className={`overflow-hidden transition-all duration-500 ease-in-out 
          bg-white dark:bg-gray-900 border-l-[4px] border-[#007ac8] 
          shadow-[0_2px_8px_-1px_rgba(26,26,26,0.2)] rounded-b-md 
          ${expanded ? "max-h-[500px] opacity-100 p-4" : "max-h-0 opacity-0 p-0"}
        `}
      >
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className="block text-gray-700 dark:text-gray-300 hover:text-[#007ac8] transition-colors"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
