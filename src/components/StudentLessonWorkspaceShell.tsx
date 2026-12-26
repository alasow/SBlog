"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import {
  Activity,
  ArrowLeft,
  BarChart3,
  BookOpenCheck,
  CheckCircle2,
  ClipboardList,
  ChevronRight,
  FilePlus2,
  Layers3,
  LibraryBig,
  List,
  PlayCircle,
  X,
} from "lucide-react";
import SarmadLogo from "@/components/SarmadLogo";
import Sidebar from "@/components/Sidebar";
import WorkspaceAccountMenu from "@/components/WorkspaceAccountMenu";
import TeacherSidebarControl, { useTeacherSidebarCollapsed } from "@/components/TeacherSidebarControl";
import { StudentSidebarToggle, studentWorkspaceNavigation, useStudentSidebarCollapsed } from "@/components/StudentWorkspaceShell";
import StudentWorkspaceChrome from "@/components/StudentWorkspaceChrome";
import categories from "@/data/categories.json";
import lessons from "@/data/lessons.json";
import { learningProgressUpdatedEvent, readLearningProgress, recordLessonCompletion, syncLocalLearningProgress } from "@/lib/learning-progress";

type Lesson = (typeof lessons)[number];

const teacherNavigation = [
  { label: "Overview", href: "/dashboard/teacher", icon: Activity },
  { label: "Lesson builder", href: "/dashboard/teacher/lesson-builder", icon: FilePlus2 },
  { label: "Curriculum", href: "/dashboard/teacher/curriculum", icon: Layers3 },
  { label: "Coursework", href: "/dashboard/teacher/assignments", icon: ClipboardList },
  { label: "Progress & results", href: "/dashboard/teacher/progress", icon: BarChart3 },
  { label: "Course catalog", href: "/courses", icon: LibraryBig },
  { label: "Learner preview", href: "/lessons", icon: PlayCircle },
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
  previewMode = false,
  modalPreview = false,
}: {
  category: string;
  lesson: string;
  children: React.ReactNode;
  previewMode?: boolean;
  modalPreview?: boolean;
}) {
  const [contentsCollapsed, setContentsCollapsed] = useState(false);
  const [contentsOpen, setContentsOpen] = useState(true);
  const teacherSidebar = useTeacherSidebarCollapsed();
  const studentSidebar = useStudentSidebarCollapsed();
  const workspaceSidebarCollapsed = previewMode ? teacherSidebar.collapsed : studentSidebar.collapsed;
  const lessonScrollRef = useRef<HTMLElement>(null);
  const { data: session } = useSession();
  const learnerId = session?.user?.role === "student" ? session.user.id : null;
  const [lessonCompleted, setLessonCompleted] = useState(false);
  const courseLessons = orderLessons(lessons.filter((item) => item.category_id === category));
  const activeLesson = courseLessons.find((item) => item.slug === lesson);
  const lessonIndex = courseLessons.findIndex((item) => item.slug === lesson);
  const courseTitle = category === "programming"
    ? "Python programming"
    : categories.find((item) => item.id === category)?.name.replaceAll("_", " ") ?? category;
  const courseSlug = categories.find((item) => item.id === category)?.slug ?? category;
  const courseProfileHref = `/courses/${courseSlug}`;
  const courseLessonsHref = `/lessons?course=${encodeURIComponent(category)}`;
  const displayName = session?.user?.fullname?.trim() || session?.user?.email || "Student";
  const initials = displayName.split(/[\s@]/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("");

  useEffect(() => {
    const syncCompletion = () => setLessonCompleted(Boolean(learnerId && activeLesson && readLearningProgress().some((record) =>
      record.kind === "lesson-completed" && record.learnerId === learnerId && record.courseId === category && record.lessonSlug === activeLesson.slug,
    )));
    syncCompletion();
    if (learnerId) void syncLocalLearningProgress(learnerId).then((records) => setLessonCompleted(Boolean(activeLesson && records.some((record) => record.kind === "lesson-completed" && record.courseId === category && record.lessonSlug === activeLesson.slug)))).catch(() => undefined);
    window.addEventListener(learningProgressUpdatedEvent, syncCompletion);
    window.addEventListener("storage", syncCompletion);
    return () => {
      window.removeEventListener(learningProgressUpdatedEvent, syncCompletion);
      window.removeEventListener("storage", syncCompletion);
    };
  }, [activeLesson, category, learnerId]);

  function markLessonComplete() {
    if (!learnerId || !activeLesson || !session?.user) return;
    recordLessonCompletion({
      learnerId,
      learnerName: session.user.fullname?.trim() || session.user.email,
      courseId: category,
      courseName: courseTitle,
      lessonSlug: activeLesson.slug,
      lessonTitle: activeLesson.title,
    });
    setLessonCompleted(true);
  }

  useLayoutEffect(() => {
    if (lessonScrollRef.current) lessonScrollRef.current.scrollTop = 0;
  }, [category, lesson]);

  return (
    <div className={`student-lesson-workspace fixed inset-0 z-0 h-[100dvh] overflow-hidden ${previewMode && !modalPreview ? "bg-white" : "bg-[#f5f7fc]"} text-[#0f172a]`}>
      <div className={`mx-auto flex h-full min-h-0 max-w-[1600px] flex-col overflow-hidden bg-white ${modalPreview ? "" : "lg:m-5 lg:h-[calc(100dvh-40px)] lg:rounded-xl lg:border lg:border-[#e1e7f0]"}`}>
        {!previewMode && !modalPreview && <StudentWorkspaceChrome displayName={displayName} current="Lessons" detail={`${courseTitle} · ${activeLesson?.title ?? ""}`} actions={<Link href={courseLessonsHref} aria-label="Back to lessons" className="inline-flex min-h-9 items-center gap-2 rounded-md border border-[#d5dced] px-2.5 text-xs font-semibold text-[#465570] hover:border-[#aab2ef] hover:text-[#087f76] sm:px-3"><ArrowLeft className="h-4 w-4" aria-hidden="true" /><span className="hidden sm:inline">Back to lessons</span></Link>} />}
      <div className={`grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(0,1fr)] overflow-hidden ${modalPreview ? "" : `${workspaceSidebarCollapsed ? "lg:grid-cols-[68px_minmax(0,1fr)]" : "lg:grid-cols-[300px_minmax(0,1fr)]"} lg:rounded-b-xl`}`}>
        {!modalPreview && <aside className={`hidden min-h-0 border-r-2 shadow-[2px_0_10px_rgba(15,23,42,0.05)] lg:flex lg:flex-col ${previewMode ? "border-[#bdcbe0] bg-[#f4f7fc]" : "border-[#c5ddd6] bg-[#eef7f4]"}`}>
          <div className={`relative flex w-full items-center ${workspaceSidebarCollapsed ? "justify-center py-4" : "justify-between px-7 py-6"}`}>{!workspaceSidebarCollapsed && <SarmadLogo variant="light" />}{previewMode ? <TeacherSidebarControl collapsed={workspaceSidebarCollapsed} onClick={teacherSidebar.toggle} sidebarWidth={320} /> : <StudentSidebarToggle collapsed={workspaceSidebarCollapsed} onClick={studentSidebar.toggle} />}</div>
          <div className="relative min-h-8 px-4 pb-3">
            {!workspaceSidebarCollapsed && <p className="max-w-[calc(100%-112px)] truncate pt-2 text-[9px] font-semibold uppercase tracking-[0.08em] text-[#648078]">{previewMode ? "Learner preview" : "Student workspace"}</p>}
            <button
              type="button"
              onClick={() => {
                if (window.matchMedia("(min-width: 1280px)").matches) setContentsCollapsed((collapsed) => !collapsed);
                else setContentsOpen((open) => !open);
              }}
              aria-label={contentsCollapsed ? "Show course contents" : "Toggle course contents"}
              aria-expanded={!contentsCollapsed}
              title="Toggle course contents"
              className="absolute right-4 -top-5 inline-flex h-8 w-[104px] items-center justify-center gap-1 whitespace-nowrap rounded-md border border-[#c6dfd8] bg-white px-1.5 text-[11px] font-medium text-[#41645c] hover:border-[#8fc1b2] hover:text-[#087f76]"
            >
              <List className="h-4 w-4" aria-hidden="true" />
              <span>Contents</span>
            </button>
          </div>
          {previewMode && !modalPreview && <Link href="/dashboard/teacher" title={workspaceSidebarCollapsed ? "Back to teaching workspace" : undefined} aria-label={workspaceSidebarCollapsed ? "Back to teaching workspace" : undefined} className={`mb-3 inline-flex min-h-9 items-center gap-2 rounded-md border border-[#d8e0ed] bg-white text-xs font-semibold text-[#52627a] shadow-sm transition hover:border-[#b9c1ec] hover:bg-[#f5f6ff] hover:text-[#373dbb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb] focus-visible:ring-offset-2 ${workspaceSidebarCollapsed ? "mx-auto w-9 justify-center px-0" : "mx-3 px-3"}`}><ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />{!workspaceSidebarCollapsed && "Back to teaching workspace"}</Link>}
          <nav aria-label="Student navigation" className="grid gap-1 px-3">
          {(previewMode ? teacherNavigation : studentWorkspaceNavigation).map((item) => {
              const Icon = item.icon;
              const active = previewMode ? item.label === "Learner preview" : item.label === "Lessons";
              return <Link key={item.href} href={item.href} title={workspaceSidebarCollapsed ? item.label : undefined} aria-label={workspaceSidebarCollapsed ? item.label : undefined} aria-current={active ? "page" : undefined} className={`flex min-h-11 items-center rounded-md text-sm transition-colors ${workspaceSidebarCollapsed ? "justify-center px-1" : "gap-3 px-3"} ${active ? previewMode ? "bg-[#eef0ff] font-semibold text-[#373dbb]" : "bg-[#dcefe9] font-semibold text-[#087f76]" : previewMode ? "text-[#53627a] hover:bg-[#f6f7fb] hover:text-[#373dbb]" : "text-[#4c6861] hover:bg-[#e4f2ee] hover:text-[#087f76]"}`}><Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />{!workspaceSidebarCollapsed && item.label}</Link>;
            })}
          </nav>
          <div className={`mt-auto w-full border-t py-4 ${workspaceSidebarCollapsed ? "border-[#d4e5df] px-2" : "border-[#d4e5df] px-5"}`}>
            <div className={`flex items-center ${workspaceSidebarCollapsed ? "justify-center" : "gap-3"}`}>
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-semibold ${previewMode ? "bg-[#eef0ff] text-[#373dbb]" : "bg-[#dcefe9] text-[#087f76]"}`}>{initials}</span>
              {!workspaceSidebarCollapsed && <span className="min-w-0"><span className="block truncate text-sm font-semibold text-[#162033]">{displayName}</span><span className="text-xs text-[#718096]">{previewMode ? "Teacher preview" : "Student"}</span></span>}
            </div>
          </div>
        </aside>}

        <div className="flex min-h-0 min-w-0 flex-col">
          {(previewMode || modalPreview) && <header className="flex min-h-[68px] shrink-0 items-center justify-between gap-4 border-b border-[#e1e7f0] bg-white px-5 sm:px-8">
            <nav aria-label="Lesson breadcrumb" className="flex min-w-0 items-center gap-2 text-xs text-[#65748b]">
              {!modalPreview && <span className="lg:hidden"><SarmadLogo variant="light" small /></span>}
              {!modalPreview && <><span className="hidden sm:inline">{previewMode ? "Teaching" : "My learning"}</span><ChevronRight className="hidden h-3.5 w-3.5 text-[#a8b2c2] sm:block" aria-hidden="true" />
              {previewMode ? <span className="hidden sm:inline">Lessons</span> : <Link href={courseProfileHref} className="hidden shrink-0 text-[#53627a] hover:text-[#087f76] sm:inline">{courseTitle}</Link>}<ChevronRight className="hidden h-3.5 w-3.5 text-[#a8b2c2] sm:block" aria-hidden="true" /></>}
              <span className="truncate font-medium text-[#26344b]">{activeLesson?.title ?? courseTitle}</span>
            </nav>
            <div className="flex shrink-0 items-center gap-2">
              {!modalPreview && (previewMode ? (
                <Link href={`/lessons?course=${encodeURIComponent(category)}`} className="inline-flex min-h-9 items-center gap-2 rounded-md border border-[#d5dced] px-3 text-xs font-semibold text-[#465570] hover:border-[#aab2ef] hover:text-[#373dbb]"><ArrowLeft className="h-4 w-4" aria-hidden="true" /><span>Back to lessons</span></Link>
              ) : (
                <div className="flex items-center gap-2">
                  <Link href={courseLessonsHref} aria-label="Back to lessons" className="inline-flex min-h-9 items-center gap-2 rounded-md border border-[#d5dced] px-2.5 text-xs font-semibold text-[#465570] hover:border-[#aab2ef] hover:text-[#087f76] sm:px-3"><ArrowLeft className="h-4 w-4" aria-hidden="true" /><span className="hidden sm:inline">Back to lessons</span></Link>
                </div>
              ))}
              {!modalPreview && <WorkspaceAccountMenu displayName={displayName} role={previewMode ? "Teacher" : "Student"} />}
            </div>
          </header>}

          {!modalPreview && <div className="relative z-[110] flex min-h-7 shrink-0 items-center justify-between gap-3 border-b border-[#e7ebf2] bg-white px-4 lg:hidden">
            <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#8491a7]">{previewMode ? "Learner preview" : "Student workspace"}</p>
            <button type="button" onClick={() => setContentsOpen((open) => !open)} aria-label={contentsOpen ? "Close course contents" : "Open course contents"} aria-expanded={contentsOpen} className="inline-flex h-8 min-w-[104px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-[#d5dced] px-2.5 text-xs font-semibold text-[#465570] hover:border-[#aab2ef] hover:text-[#373dbb]">
              <List className="h-4 w-4" aria-hidden="true" /><span>Contents</span>
            </button>
          </div>}

          <div className={`flex min-h-0 flex-1 overflow-hidden ${modalPreview ? "flex-col md:flex-row" : ""}`}>
            {(modalPreview ? contentsOpen : !contentsCollapsed) && (
              <aside className={modalPreview
                ? "flex h-[32dvh] min-h-0 w-full shrink-0 flex-col overflow-hidden border-b border-[#e1e7f0] bg-white md:h-full md:w-[30vw] md:min-w-[220px] md:max-w-[300px] md:border-b-0 md:border-r"
                : "hidden h-full w-[320px] min-h-0 shrink-0 overflow-hidden border-r border-[#e1e7f0] bg-white xl:flex xl:flex-col"}>
                <Sidebar selectedCategory={category} activeLesson={lesson} onToggleCollapse={() => modalPreview ? setContentsOpen(false) : setContentsCollapsed(true)} />
              </aside>
            )}

            <div className={`flex ${modalPreview ? "h-auto" : "h-full"} min-h-0 min-w-0 flex-1 flex-col overflow-hidden`}>
              {previewMode && !modalPreview && <nav aria-label="Student navigation" className="flex shrink-0 gap-1 overflow-x-auto border-b border-[#e7ebf2] bg-white px-3 py-2 lg:hidden">
                {teacherNavigation.map((item) => {
                  const Icon = item.icon;
                  const active = previewMode ? item.label === "Learner preview" : item.label === "Lessons";
                  return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md px-2.5 text-xs font-medium ${active ? "bg-[#eef0ff] text-[#373dbb]" : "text-[#53627a] hover:bg-[#f6f7fb]"}`}><Icon className="h-4 w-4" aria-hidden="true" />{item.label}</Link>;
                })}
              </nav>}

              <div className="flex min-h-[58px] shrink-0 items-center justify-between gap-4 border-b border-[#e1e7f0] bg-[#fbfcff] px-5 sm:px-7">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-[#eef0ff] text-[#373dbb]"><BookOpenCheck className="h-[18px] w-[18px]" aria-hidden="true" /></span>
                  <span className="truncate text-sm font-semibold text-[#172033]">{courseTitle}</span>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="hidden text-xs text-[#65748b] sm:inline">Lesson {lessonIndex + 1} of {courseLessons.length}</span>
                  <button type="button" onClick={() => setContentsOpen((open) => !open)} aria-label={contentsOpen ? "Close course contents" : "Open course contents"} aria-expanded={contentsOpen} className={`inline-flex min-h-9 items-center gap-2 rounded-md border border-[#d5dced] px-2.5 text-xs font-semibold text-[#465570] hover:bg-white ${modalPreview ? "" : "xl:hidden"}`}>
                    <List className="h-4 w-4" aria-hidden="true" /><span>Contents</span>
                  </button>
                </div>
              </div>

              <section ref={lessonScrollRef} className={`min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain ${previewMode && !modalPreview ? "bg-white" : "bg-[#f8faff]"} px-4 py-5 sm:px-7 sm:py-7 lg:px-10`}>
                <div className="mx-auto w-full max-w-[860px]">
                  {children}
                  {!previewMode && learnerId && activeLesson && (
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#dfe5ef] pt-4">
                      <p className="text-xs text-[#65748b]">{lessonCompleted ? "Your progress is saved in this browser." : "Finished this lesson? Mark it complete to update your progress."}</p>
                      <button type="button" onClick={markLessonComplete} disabled={lessonCompleted} aria-pressed={lessonCompleted} className={`inline-flex min-h-9 items-center gap-2 rounded-md px-3.5 text-xs font-semibold transition ${lessonCompleted ? "border border-emerald-200 bg-emerald-50 text-emerald-800" : "bg-[#373dbb] text-white hover:bg-[#2e34a4]"}`}>
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />{lessonCompleted ? "Lesson completed" : "Mark lesson complete"}
                      </button>
                    </div>
                  )}
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
      </div>

      {!modalPreview && contentsOpen && (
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
