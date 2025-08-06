"use client";

import { useState } from "react";

interface TOCItem {
  level: number;
  id: string;
  text: string;
}

interface LessonData {
  slug: string;
  title: string;
  description: string;
  content: string;
  toc?: TOCItem[];
}

import { MenuIcon, XIcon } from "lucide-react";

export default function LessonContentClient({ lesson }: { lesson: LessonData }) {
  const [showTOC, setShowTOC] = useState(false);

  return (
    <div className="relative flex flex-col lg:flex-row max-w-screen-xl mx-auto px-4 py-8 gap-8">
      
      {/* Mobile: Toggle TOC button */}
      {lesson.toc && lesson.toc.length > 0 && (
        <>
          <button
            onClick={() => setShowTOC(true)}
            className="lg:hidden mb-4 flex items-center gap-2 text-blue-600"
          >
            <MenuIcon className="w-5 h-5" />
            Show Topics
          </button>

          {/* Slide-in TOC drawer */}
          {showTOC && (
            <div className="fixed inset-0 z-50 bg-black bg-opacity-40 flex">
              <div className="w-64 bg-white dark:bg-gray-900 p-4 overflow-y-auto shadow-lg">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-semibold">Topics</h2>
                  <button onClick={() => setShowTOC(false)}>
                    <XIcon className="w-5 h-5 text-gray-600" />
                  </button>
                </div>
                <ul className="space-y-2">
                  {lesson.toc.map((item) => (
                    <li key={item.id} style={{ marginLeft: `${(item.level - 2) * 1}rem` }}>
                      <a
                        href={`#${item.id}`}
                        className="block text-sm text-blue-600 hover:underline"
                        onClick={() => setShowTOC(false)}
                      >
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              {/* Clicking outside closes TOC */}
              <div className="flex-1" onClick={() => setShowTOC(false)} />
            </div>
          )}
        </>
      )}

      {/* Main content */}
      <article className="prose prose-lg dark:prose-invert max-w-3xl w-full">
        <h1 className="text-3xl font-bold mb-2">{lesson.title}</h1>

        {lesson.description && (
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
            {lesson.description}
          </p>
        )}

        {/* Desktop static TOC */}
        {lesson.toc && lesson.toc.length > 0 && (
          <div className="hidden lg:block mb-8 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <h2 className="text-xl font-semibold mb-2">Table of Contents</h2>
            <ul className="space-y-1">
              {lesson.toc.map((item) => (
                <li key={item.id} style={{ marginLeft: `${(item.level - 2) * 1}rem` }}>
                  <a
                    href={`#${item.id}`}
                    className="hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    {item.text}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div
          className="lesson-content"
          dangerouslySetInnerHTML={{ __html: lesson.content }}
        />
      </article>
    </div>
  );
}
