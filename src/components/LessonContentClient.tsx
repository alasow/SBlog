"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";

interface TOCItem {
  level: number;
  id: string;
  text: string;
}

interface LessonData {
  title: string;
  description?: string;
  content: string;
  toc?: TOCItem[];
}

export default function LessonContentClient({
  lesson,
}: {
  lesson: LessonData;
}) {
  const [showTOC, setShowTOC] = useState(false);

  return (
    <div className="w-full overflow-x-hidden">

      {/* Mobile TOC Button */}
      {lesson.toc && lesson.toc.length > 0 && (
        <button
          onClick={() => setShowTOC(true)}
          className="lg:hidden mb-4 flex items-center gap-2 text-blue-600"
        >
          <Menu className="w-4 h-4" />
          Topics
        </button>
      )}

      {/* Mobile TOC Drawer */}
      {showTOC && (
        <div className="fixed inset-0 z-50 flex">
          <div className="w-72 bg-white p-4 shadow-xl overflow-y-auto">
            <div className="flex justify-between mb-4">
              <h3 className="font-semibold">Contents</h3>
              <button onClick={() => setShowTOC(false)}>
                <X />
              </button>
            </div>
            <ul className="space-y-2 text-sm">
              {lesson.toc?.map((item) => (
                <li
                  key={item.id}
                  style={{ marginLeft: `${(item.level - 2) * 12}px` }}
                >
                  <a
                    href={`#${item.id}`}
                    onClick={() => setShowTOC(false)}
                    className="text-blue-600 hover:underline"
                  >
                    {item.text}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div
            className="flex-1 bg-black/30"
            onClick={() => setShowTOC(false)}
          />
        </div>
      )}

      {/* MAIN CONTENT */}
      <div className="w-full px-2 sm:px-3 md:px-4 lg:px-8">
        <article
          className="
            prose prose-lg
            mx-auto
            w-full
            max-w-full lg:max-w-[1100px]
          "
        >
          <h1>{lesson.title}</h1>

          {lesson.description && (
            <p className="text-gray-600 text-lg">{lesson.description}</p>
          )}

          <div
            className="lesson-content"
            dangerouslySetInnerHTML={{ __html: lesson.content }}
          />
        </article>
      </div>

      {/* Desktop TOC */}
      {lesson.toc && lesson.toc.length > 0 && (
        <aside className="hidden lg:block mt-10 border-t pt-6 max-w-[1100px] mx-auto px-4">
          <h3 className="font-semibold mb-3">On this page</h3>
          <ul className="space-y-2 text-sm">
            {lesson.toc.map((item) => (
              <li
                key={item.id}
                style={{ marginLeft: `${(item.level - 2) * 12}px` }}
              >
                <a href={`#${item.id}`} className="hover:text-blue-600">
                  {item.text}
                </a>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </div>
  );
}
