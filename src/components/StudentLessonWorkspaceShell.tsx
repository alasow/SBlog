"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import {
  BookOpen,
  BookOpenCheck,
  ChevronRight,
  Compass,
  LibraryBig,
  List,
  X,
} from "lucide-react";
import SarmadLogo from "@/components/SarmadLogo";
import Sidebar from "@/components/Sidebar";
import categories from "@/data/categories.json";
import lessons from "@/data/lessons.json";

type Lesson = (typeof lessons)[number];

const workspaceNavigation = [
  { label: "Overview", href: "/dashboard/student", icon: Compass },
  { label: "My courses", href: "/my-courses", icon: BookOpen },
  { label: "Course catalog", href: "/courses", icon: LibraryBig },
  { label: "Lessons", href: "/lessons", icon: BookOpenCheck },
];

function orderLessons(items: Lesson[]) {
  const sortedByOrder = [...items].sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
  const groups = new Map<string, number>();
  sortedByOrder.forEach((item) => {
    if (!groups.has(item.group)) groups.set(item.group, groups.size);
  });
  return [...items].sort((a, b) => {
    const byGroup = (groups.get(a.group) ?? 0) - (groups.get(b.group) ?? 0);
    return byGroup || a.order - b.order || a.title.localeCompare(b.title);
  });
}

export default function StudentLessonWorkspaceShell({
  category,
  lesson,
  children,
}: {
  category: string;
  lesson: string;
  children: React.ReactNode;
}) {
  const [contentsCollapsed, setContentsCollapsed] = useState(false);
  const [contentsOpen, setContentsOpen] = useState(true);
  const lessonScrollRef = useRef<HTMLElement>(null);
  const { data: session } = useSession();
  const courseLessons = orderLessons(lessons.filter((item) => item.category_id === category));
  const activeLesson = courseLessons.find((item) => item.slug === lesson);
  const lessonIndex = courseLessons.findIndex((item) => item.slug === lesson);
  const courseTitle = category === "programming"
    ? "Python programming"
    : categories.find((item) => item.id === category)?.name.replaceAll("_", " ") ?? category;
  const displayName = session?.user?.fullname?.trim() || session?.user?.email || "Student";
  const initials = displayName.split(/[\s@]/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("");

  useLayoutEffect(() => {
    if (lessonScrollRef.current) lessonScrollRef.current.scrollTop = 0;
  }, [category, lesson]);

  return (
    <div className="student-lesson-workspace fixed inset-0 z-0 h-[100dvh] overflow-hidden bg-[#f5f7fc] text-[#0f172a]">
      <div className="mx-auto grid h-full min-h-0 max-w-[1600px] grid-cols-1 grid-rows-[minmax(0,1fr)] overflow-hidden bg-white lg:m-5 lg:h-[calc(100dvh-40px)] lg:grid-cols-[300px_minmax(0,1fr)] lg:rounded-xl lg:border lg:border-[#e1e7f0]">
        <aside className="hidden min-h-0 border-r border-[#e1e7f0] bg-white lg:flex lg:flex-col">
          <div className="px-7 py-6"><SarmadLogo variant="light" /></div>
          <div className="relative min-h-8 px-4 pb-3">
            <p className="max-w-[calc(100%-112px)] truncate pt-2 text-[9px] font-semibold uppercase tracking-[0.08em] text-[#8491a7]">Student workspace</p>
            <button
              type="button"
              onClick={() => {
                if (window.matchMedia("(min-width: 1280px)").matches) setContentsCollapsed((collapsed) => !collapsed);
                else setContentsOpen((open) => !open);
              }}
              aria-label={contentsCollapsed ? "Show course contents" : "Toggle course contents"}
              aria-expanded={!contentsCollapsed}
              title="Toggle course contents"
              className="absolute right-4 -top-5 inline-flex h-8 w-[104px] items-center justify-center gap-1 whitespace-nowrap rounded-md border border-[#d5dced] px-1.5 text-[11px] font-medium text-[#465570] hover:border-[#aab2ef] hover:text-[#373dbb]"
            >
              <List className="h-4 w-4" aria-hidden="true" />
              <span>Contents</span>
            </button>
          </div>
          <nav aria-label="Student navigation" className="grid gap-1 px-3">
            {workspaceNavigation.map((item) => {
              const Icon = item.icon;
              const active = item.label === "Lessons";
              return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`flex min-h-11 items-center gap-3 rounded-md px-3 text-sm transition-colors ${active ? "bg-[#eef0ff] font-semibold text-[#373dbb]" : "text-[#53627a] hover:bg-[#f6f7fb] hover:text-[#373dbb]"}`}><Icon className="h-[18px] w-[18px]" aria-hidden="true" />{item.label}</Link>;
            })}
          </nav>
          <div className="mt-auto border-t border-[#e7ebf2] px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#eef0ff] text-sm font-semibold text-[#373dbb]">{initials}</span>
              <span className="min-w-0"><span className="block truncate text-sm font-semibold text-[#162033]">{displayName}</span><span className="text-xs text-[#718096]">Student</span></span>
            </div>
          </div>
        </aside>

        <div className="flex min-h-0 min-w-0 flex-col">
          <header className="flex min-h-[68px] shrink-0 items-center justify-between gap-4 border-b border-[#e1e7f0] bg-white px-5 sm:px-8">
            <nav aria-label="Lesson breadcrumb" className="flex min-w-0 items-center gap-2 text-xs text-[#65748b]">
              <span className="lg:hidden"><SarmadLogo variant="light" small /></span>
              <span className="hidden sm:inline">My learning</span><ChevronRight className="hidden h-3.5 w-3.5 text-[#a8b2c2] sm:block" aria-hidden="true" />
              <span className="hidden sm:inline">Lessons</span><ChevronRight className="hidden h-3.5 w-3.5 text-[#a8b2c2] sm:block" aria-hidden="true" />
              <span className="truncate font-medium text-[#26344b]">{activeLesson?.title ?? courseTitle}</span>
            </nav>
            <Link href="/my-courses" className="inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md border border-[#d5dced] px-3 text-xs font-semibold text-[#465570] hover:border-[#aab2ef] hover:text-[#373dbb]">
              <BookOpen className="h-4 w-4" aria-hidden="true" /><span>My courses</span>
            </Link>
          </header>

          <div className="relative z-[110] flex min-h-7 shrink-0 items-center justify-between gap-3 border-b border-[#e7ebf2] bg-white px-4 lg:hidden">
            <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#8491a7]">Student workspace</p>
            <button type="button" onClick={() => setContentsOpen((open) => !open)} aria-label={contentsOpen ? "Close course contents" : "Open course contents"} aria-expanded={contentsOpen} className="inline-flex h-8 min-w-[104px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-[#d5dced] px-2.5 text-xs font-semibold text-[#465570] hover:border-[#aab2ef] hover:text-[#373dbb]">
              <List className="h-4 w-4" aria-hidden="true" /><span>Contents</span>
            </button>
          </div>

          <div className="flex min-h-0 flex-1 overflow-hidden">
            {!contentsCollapsed && (
              <aside className="hidden h-full w-[320px] min-h-0 shrink-0 overflow-hidden border-r border-[#e1e7f0] bg-white xl:flex xl:flex-col">
                <Sidebar selectedCategory={category} activeLesson={lesson} onToggleCollapse={() => setContentsCollapsed(true)} />
              </aside>
            )}

            <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
              <nav aria-label="Student navigation" className="flex shrink-0 gap-1 overflow-x-auto border-b border-[#e7ebf2] bg-white px-3 py-2 lg:hidden">
                {workspaceNavigation.map((item) => {
                  const Icon = item.icon;
                  const active = item.label === "Lessons";
                  return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md px-2.5 text-xs font-medium ${active ? "bg-[#eef0ff] text-[#373dbb]" : "text-[#53627a] hover:bg-[#f6f7fb]"}`}><Icon className="h-4 w-4" aria-hidden="true" />{item.label}</Link>;
                })}
              </nav>

              <div className="flex min-h-[58px] shrink-0 items-center justify-between gap-4 border-b border-[#e1e7f0] bg-[#fbfcff] px-5 sm:px-7">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-[#eef0ff] text-[#373dbb]"><BookOpenCheck className="h-[18px] w-[18px]" aria-hidden="true" /></span>
                  <span className="truncate text-sm font-semibold text-[#172033]">{courseTitle}</span>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="hidden text-xs text-[#65748b] sm:inline">Lesson {lessonIndex + 1} of {courseLessons.length}</span>
                  <button type="button" onClick={() => setContentsOpen((open) => !open)} aria-label={contentsOpen ? "Close course contents" : "Open course contents"} aria-expanded={contentsOpen} className="inline-flex min-h-9 items-center gap-2 rounded-md border border-[#d5dced] px-2.5 text-xs font-semibold text-[#465570] hover:bg-white xl:hidden">
                    <List className="h-4 w-4" aria-hidden="true" /><span>Contents</span>
                  </button>
                </div>
              </div>

              <section ref={lessonScrollRef} className="h-[calc(100dvh-210px)] min-h-0 min-w-0 shrink-0 overflow-y-auto overscroll-contain bg-[#f8faff] px-4 py-5 sm:px-7 sm:py-7 lg:h-[calc(100dvh-166px)] lg:px-10">
                <div className="mx-auto w-full max-w-[860px]">{children}</div>
              </section>
            </div>
          </div>
        </div>
      </div>

      {contentsOpen && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 top-[128px] z-[100] bg-transparent xl:hidden">
          <aside className="pointer-events-auto flex h-full w-[320px] max-w-full flex-col overflow-hidden border-r border-[#dfe5ef] bg-white shadow-xl">
            <div className="flex min-h-14 shrink-0 items-center justify-between border-b border-[#e7ebf2] px-4">
              <span className="text-sm font-semibold text-[#172033]">Course contents</span>
              <button type="button" onClick={() => setContentsOpen(false)} aria-label="Close course contents" className="grid h-9 w-9 place-items-center rounded-md text-[#53627a] hover:bg-[#f2f4f9]"><X className="h-4 w-4" aria-hidden="true" /></button>
            </div>
            <div className="min-h-0 flex-1 overflow-hidden"><Sidebar selectedCategory={category} activeLesson={lesson} /></div>
          </aside>
        </div>
      )}
    </div>
  );
}
