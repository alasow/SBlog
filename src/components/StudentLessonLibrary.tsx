"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, BookOpen, ChevronDown, FileText, Search } from "lucide-react";
import categories from "@/data/categories.json";

export type LessonLibraryItem = {
  id: string;
  title: string;
  slug: string;
  category_id: string;
  content: string;
  group: string;
  order: number;
};

const allSubjects = "All lessons";

export default function StudentLessonLibrary({ lessons }: { lessons: LessonLibraryItem[] }) {
  const [query, setQuery] = useState("");
  const [activeSubject, setActiveSubject] = useState(allSubjects);
  const subjectName = (categoryId: string) => {
    const category = categories.find((item) => item.id === categoryId);
    return category?.name.replaceAll("_", " ") ?? categoryId;
  };
  const subjects = useMemo(
    () => Array.from(new Set(lessons.map((lesson) => subjectName(lesson.category_id)))),
    [lessons]
  );
  const groups = useMemo(() => {
    const queryText = query.trim().toLowerCase();
    const visible = lessons.filter((lesson) => {
      const subject = subjectName(lesson.category_id);
      const matchesSubject = activeSubject === allSubjects || subject === activeSubject;
      const searchable = `${lesson.title} ${lesson.content} ${lesson.group} ${subject}`.toLowerCase();
      return matchesSubject && searchable.includes(queryText);
    });
    const grouped = new Map<string, LessonLibraryItem[]>();
    for (const lesson of visible) {
      const key = `${lesson.category_id}::${lesson.group}`;
      const entries = grouped.get(key) ?? [];
      entries.push(lesson);
      grouped.set(key, entries);
    }
    return Array.from(grouped, ([key, entries]) => {
      const [categoryId, group] = key.split("::");
      return {
        key,
        subject: subjectName(categoryId),
        categoryId,
        group,
        lessons: entries.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title)),
      };
    });
  }, [activeSubject, lessons, query]);
  const visibleCount = groups.reduce((sum, group) => sum + group.lessons.length, 0);

  return (
    <section aria-label="Lesson library" className="min-w-0">
      <div className="mb-4 flex flex-col gap-3">
        <label className="relative block w-full self-end sm:max-w-[360px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8794aa]" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search lessons or topics"
            aria-label="Search lessons or topics"
            className="h-10 w-full rounded-md border border-[#dce2ed] bg-white pl-10 pr-3 text-sm text-[#172033] placeholder:text-[#8794aa] focus:border-[#7d83d5] focus:outline-none focus:ring-2 focus:ring-[#eef0ff]"
          />
        </label>
        <div className="flex flex-wrap gap-2" aria-label="Filter by subject">
          {[allSubjects, ...subjects].map((subject) => (
            <button
              key={subject}
              type="button"
              aria-pressed={activeSubject === subject}
              onClick={() => setActiveSubject(subject)}
              className={`inline-flex min-h-9 items-center rounded-full border px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb] focus-visible:ring-offset-2 ${activeSubject === subject ? "border-[#373dbb] bg-[#373dbb] text-white" : "border-[#dce2ed] bg-white text-[#53627a] hover:border-[#aab2ef] hover:text-[#373dbb]"}`}
            >{subject}</button>
          ))}
        </div>
      </div>

      <div className="mb-3 flex items-center justify-between gap-3 text-xs text-[#65748b]" aria-live="polite">
        <h2 className="font-semibold text-[#26344b]">Browse lessons</h2>
        <span>{visibleCount} {visibleCount === 1 ? "lesson" : "lessons"}</span>
      </div>

      {groups.length ? (
        <div className="grid gap-3 xl:grid-cols-2">
          {groups.map((group) => (
            <details
              key={group.key}
              open={query.trim() ? true : undefined}
              className="group overflow-hidden rounded-md border border-[#dfe5ef] bg-white"
            >
              <summary
                onClick={(event) => {
                  const details = event.currentTarget.parentElement;
                  if (!(details instanceof HTMLDetailsElement) || details.open) return;

                  requestAnimationFrame(() => {
                    const rect = details.getBoundingClientRect();
                    const viewportBottom = window.innerHeight - 24;
                    const maxVisibleHeight = window.innerHeight - 120;

                    if (rect.height > maxVisibleHeight && rect.top > 100) {
                      window.scrollBy({ top: rect.top - 100, behavior: "smooth" });
                    } else if (rect.bottom > viewportBottom) {
                      window.scrollBy({ top: rect.bottom - viewportBottom, behavior: "smooth" });
                    }
                  });
                }}
                className="flex min-h-[54px] cursor-pointer list-none items-center gap-3 px-4 py-2.5 marker:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#373dbb] [&::-webkit-details-marker]:hidden"
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-[#eef0ff] text-[#373dbb]"><BookOpen className="h-4 w-4" aria-hidden="true" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold text-[#172033]">{group.subject} <span className="font-normal text-[#718096]">· {group.group}</span></span>
                  <span className="mt-0.5 block text-[11px] text-[#718096]">{group.lessons.length} {group.lessons.length === 1 ? "lesson" : "lessons"}</span>
                </span>
                <ChevronDown className="h-4 w-4 shrink-0 text-[#75839a] transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <ul className="border-t border-[#edf0f5] px-3">
                {group.lessons.map((lesson) => (
                  <li key={lesson.id} className="border-b border-[#edf0f5] last:border-b-0">
                    <Link href={`/lessons/${lesson.category_id}/${lesson.slug}`} className="flex min-h-[58px] items-center gap-3 py-2.5 text-left hover:text-[#373dbb]">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-[#f4f6fa] text-[#718096]"><FileText className="h-4 w-4" aria-hidden="true" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-semibold text-[#27344a]">{lesson.title}</span>
                        <span className="mt-1 block truncate text-[11px] text-[#718096]">{lesson.content}</span>
                      </span>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-[#8794aa]" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      ) : (
        <div className="rounded-md border border-dashed border-[#d7deea] bg-white px-6 py-12 text-center">
          <Search className="mx-auto h-6 w-6 text-[#8794aa]" aria-hidden="true" />
          <h3 className="mt-3 text-sm font-semibold text-[#172033]">No lessons found</h3>
          <p className="mt-1 text-xs text-[#718096]">Try a different lesson title or subject.</p>
        </div>
      )}
    </section>
  );
}
