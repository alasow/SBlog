"use client";

import Link from "next/link";
import lessonsJson from "@/data/lessons.json";
import React, { useMemo } from "react";
import Image from "next/image";
import { courseMeta } from "@/data/courseMeta";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Circle, CircleCheck, PlayCircle, X } from "lucide-react";
import { learningProgressUpdatedEvent, readLearningProgress, syncLocalLearningProgress } from "@/lib/learning-progress";

type Lesson = {
  id: string;
  title: string;
  slug: string;
  category_id: string;
  group: string;
  order: number;
};

type SidebarProps = {
  selectedCategory: string | null;
  activeLesson?: string | null;
  onNavigate?: () => void;
  onToggleCollapse?: () => void;
};



function Sidebar({ selectedCategory, activeLesson, onNavigate, onToggleCollapse }: SidebarProps) {
  const lessons = lessonsJson as Lesson[];
  const { data: session } = useSession();
  const [readLessons, setReadLessons] = useState<string[]>([]);
  const userId = session?.user?.role === "student" ? session.user.id : null;


  const groupedLessons = useMemo(() => {
    if (!selectedCategory) return {};

    const filtered = lessons
      .filter((l) => l.category_id === selectedCategory)
      .sort((a, b) => a.order - b.order);

    return filtered.reduce<Record<string, Lesson[]>>((acc, lesson) => {
      if (!acc[lesson.group]) acc[lesson.group] = [];
      acc[lesson.group].push(lesson);
      return acc;
    }, {});
  }, [lessons, selectedCategory]);

  useEffect(() => {
    if (!selectedCategory || !userId) {
      setReadLessons([]);
      return;
    }

    const syncReadLessons = () => {
      setReadLessons(readLearningProgress()
        .filter((record) => record.kind === "lesson-completed" && record.learnerId === userId && record.courseId === selectedCategory)
        .map((record) => record.lessonSlug));
    };
    syncReadLessons();
    void syncLocalLearningProgress(userId).then((records) => setReadLessons(records
      .filter((record) => record.kind === "lesson-completed" && record.courseId === selectedCategory)
      .map((record) => record.lessonSlug))).catch(() => undefined);
    window.addEventListener(learningProgressUpdatedEvent, syncReadLessons);
    window.addEventListener("storage", syncReadLessons);
    return () => {
      window.removeEventListener(learningProgressUpdatedEvent, syncReadLessons);
      window.removeEventListener("storage", syncReadLessons);
    };
  }, [selectedCategory, userId]);

  const meta = selectedCategory ? courseMeta[selectedCategory] : null;
  const hasLessons = Object.keys(groupedLessons).length > 0;

  return (
    <div className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-white">
      {meta && (
        <div className="shrink-0 border-b border-[#e7ebf2] px-4 py-3">
          <Image
            src={meta.logo}
            alt={meta.title}
            width={400}
            height={140}
            className="block h-auto w-full object-contain object-left"
            priority
          />
          <div className="mt-2 flex min-h-8 items-center justify-between gap-2">
            <p className="text-sm font-semibold text-[#172033]">Course contents</p>
            {onToggleCollapse && (
              <button type="button" onClick={onToggleCollapse} aria-label="Collapse course contents" className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-[#53627a] hover:bg-[#f1f3f8] hover:text-[#373dbb]">
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2.5 [touch-action:pan-y]">
        {!hasLessons && (
          <p className="px-2 py-3 text-sm text-[#65748b]">No lessons found.</p>
        )}

        {hasLessons &&
          Object.entries(groupedLessons).map(([group, lessons], groupIndex) => (
            <section key={group} className="mb-4">
              <h4 className="px-2.5 py-2 text-[10px] font-bold uppercase tracking-[0.07em] text-[#697793]">
                {groupIndex + 1} · {group}
              </h4>

              <ul className="grid gap-0.5">
                {lessons.map((lesson) => {
                  const isActive = lesson.slug === activeLesson;

                  return (
                    <li key={lesson.id}>
                      <Link
                        href={`/lessons/${selectedCategory}/${lesson.slug}`}
                        onClick={() => onNavigate?.()}
                        aria-current={isActive ? "page" : undefined}
                        className={`flex min-h-10 items-center gap-2 rounded-md px-2.5 py-2 text-xs leading-4 transition-colors ${
                          isActive
                            ? "bg-[#eef0ff] font-semibold text-[#373dbb]"
                            : "text-[#53627a] hover:bg-[#f6f7fb] hover:text-[#373dbb]"
                        }`}
                      >
                        {isActive ? (
                          <PlayCircle className="h-4 w-4 shrink-0 text-[#373dbb]" aria-label="Current lesson" />
                        ) : readLessons.includes(lesson.slug) ? (
                          <CircleCheck className="h-4 w-4 shrink-0 text-[#3f8068]" aria-label="Read lesson" />
                        ) : (
                          <Circle className="h-4 w-4 shrink-0 text-[#8794aa]" aria-hidden="true" />
                        )}
                        <span className="min-w-0 flex-1">{lesson.title}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
      </div>
    </div>
  );
}

export default React.memo(Sidebar);
