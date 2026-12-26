"use client";

import Link from "next/link";
import { useState } from "react";
import { Activity, ArrowLeft, ArrowRight, BarChart3, BookOpen, ClipboardList, FilePlus2, Layers3, LibraryBig, PlayCircle } from "lucide-react";
import SarmadLogo from "@/components/SarmadLogo";
import StudentWorkspaceChrome from "@/components/StudentWorkspaceChrome";
import WorkspaceLogoutButton from "@/components/WorkspaceLogoutButton";
import TeacherWorkspaceChrome from "@/components/TeacherWorkspaceChrome";
import TeacherSidebarControl, { useTeacherSidebarCollapsed } from "@/components/TeacherSidebarControl";
import { StudentSidebarToggle, studentWorkspaceNavigation, useStudentSidebarCollapsed } from "@/components/StudentWorkspaceShell";
import type { LessonLibraryItem } from "@/components/StudentLessonLibrary";
import categories from "@/data/categories.json";

const teacherNavigation = [
  { label: "Overview", href: "/dashboard/teacher", icon: Activity },
  { label: "Lesson builder", href: "/dashboard/teacher/lesson-builder", icon: FilePlus2 },
  { label: "Curriculum", href: "/dashboard/teacher/curriculum", icon: Layers3 },
  { label: "Coursework", href: "/dashboard/teacher/assignments", icon: ClipboardList },
  { label: "Progress & results", href: "/dashboard/teacher/progress", icon: BarChart3 },
  { label: "Course catalog", href: "/courses", icon: LibraryBig },
  { label: "Learner preview", href: "/lessons", icon: PlayCircle, active: true },
];

export default function StudentLessonLibraryWorkspace({
  lessons,
  displayName,
  previewMode = false,
  initialCourseId = "",
}: {
  lessons: LessonLibraryItem[];
  displayName: string;
  previewMode?: boolean;
  initialCourseId?: string;
}) {
  const [selectedCourseId, setSelectedCourseId] = useState(initialCourseId);
  const teacherSidebar = useTeacherSidebarCollapsed();
  const studentSidebar = useStudentSidebarCollapsed();
  const sidebarCollapsed = previewMode ? teacherSidebar.collapsed : studentSidebar.collapsed;
  const initials = displayName
    .split(/[\s@]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
  const previewCourses = categories
    .map((course) => ({ ...course, lessons: lessons.filter((lesson) => lesson.category_id === course.id) }))
    .filter((course) => course.lessons.length > 0);
  const selectedCourse = previewCourses.find((course) => course.id === selectedCourseId);

  return (
    <main className={`min-h-[calc(100vh-56px)] ${previewMode ? "bg-white" : "bg-[#f5f7fc]"} text-[#0f172a]`}>
      {!previewMode && <StudentWorkspaceChrome displayName={displayName} current="Lessons" />}
      <div className={`mx-auto min-h-[calc(100vh-56px)] max-w-[1600px] overflow-clip bg-white lg:mx-5 lg:mb-5 lg:grid ${sidebarCollapsed ? "lg:grid-cols-[68px_minmax(0,1fr)]" : "lg:grid-cols-[255px_minmax(0,1fr)]"} lg:rounded-xl lg:border lg:border-[#dce9e5]`}>
        <aside className={`hidden border-r-2 shadow-[2px_0_10px_rgba(15,23,42,0.05)] lg:flex lg:flex-col ${previewMode ? "border-[#bdcbe0] bg-[#f4f7fc]" : "border-[#c5ddd6] bg-[#eef7f4]"} ${sidebarCollapsed ? "items-center" : ""}`}>
          <div className={`relative flex min-h-[70px] w-full items-center ${sidebarCollapsed ? "justify-center" : "justify-between px-6"}`}>{!sidebarCollapsed && <SarmadLogo variant="light" />}{previewMode ? <TeacherSidebarControl collapsed={sidebarCollapsed} onClick={teacherSidebar.toggle} /> : <StudentSidebarToggle collapsed={sidebarCollapsed} onClick={studentSidebar.toggle} />}</div>
          {!sidebarCollapsed && <p className={`px-7 pb-3 text-[11px] font-semibold uppercase tracking-[0.08em] ${previewMode ? "text-[#8491a7]" : "text-[#648078]"}`}>{previewMode ? "Learner preview" : "Student workspace"}</p>}
          {previewMode && <Link href="/dashboard/teacher" title={sidebarCollapsed ? "Back to teaching workspace" : undefined} aria-label={sidebarCollapsed ? "Back to teaching workspace" : undefined} className={`mb-3 inline-flex min-h-10 items-center gap-2 rounded-md border border-[#d8e0ed] bg-white text-xs font-semibold text-[#52627a] shadow-sm transition hover:border-[#b9c1ec] hover:bg-[#f5f6ff] hover:text-[#373dbb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb] focus-visible:ring-offset-2 ${sidebarCollapsed ? "mx-auto w-10 justify-center px-0" : "mx-3 px-3"}`}><ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />{!sidebarCollapsed && "Back to teaching workspace"}</Link>}
          <nav aria-label="Student navigation" className={`grid w-full gap-1 ${sidebarCollapsed ? "px-2" : "px-3"}`}>
            {(previewMode ? teacherNavigation : studentWorkspaceNavigation).map((item) => {
              const Icon = item.icon;
              const itemActive = previewMode ? "active" in item && item.active : item.label === "Lessons";
              return (
                <Link key={item.label} href={item.href} title={sidebarCollapsed ? item.label : undefined} aria-label={sidebarCollapsed ? item.label : undefined} aria-current={itemActive ? "page" : undefined} className={`flex min-h-11 items-center rounded-md text-sm transition-colors ${sidebarCollapsed ? "justify-center px-1" : "gap-3 px-3"} ${itemActive ? previewMode ? "bg-[#eef0ff] font-semibold text-[#373dbb]" : "bg-[#dcefe9] font-semibold text-[#087f76]" : previewMode ? "text-[#53627a] hover:bg-[#f6f7fb] hover:text-[#373dbb]" : "text-[#4c6861] hover:bg-[#e4f2ee] hover:text-[#087f76]"}`}>
                  <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />{!sidebarCollapsed && item.label}
                </Link>
              );
            })}
          </nav>
          <div className={`mt-auto w-full border-t py-4 ${sidebarCollapsed ? "px-2" : "px-5"} ${previewMode ? "border-[#d2dceb]" : "border-[#d4e5df]"}`}>
            <div className={`flex items-center ${sidebarCollapsed ? "justify-center" : "gap-3"}`}>
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-semibold ${previewMode ? "bg-[#eef0ff] text-[#373dbb]" : "bg-[#dcefe9] text-[#087f76]"}`}>{initials}</span>
              {!sidebarCollapsed && <span className="min-w-0"><span className="block truncate text-sm font-semibold text-[#162033]">{displayName}</span><span className="block text-xs text-[#718096]">{previewMode ? "Teacher preview" : "Student"}</span>{previewMode && <WorkspaceLogoutButton compact />}</span>}
            </div>
          </div>
        </aside>

        <div className="min-w-0">
          {previewMode && <TeacherWorkspaceChrome displayName={displayName} current="Learner preview" detail={selectedCourse?.name.replaceAll("_", " ")} />}

          {!previewMode && <nav aria-label="Student navigation" className="flex gap-1 overflow-x-auto border-b border-[#e7ebf2] bg-white px-4 py-2 lg:hidden">
            {(previewMode ? teacherNavigation : studentWorkspaceNavigation).map((item) => {
              const Icon = item.icon;
              const itemActive = previewMode ? "active" in item && item.active : item.label === "Lessons";
              return <Link key={item.href} href={item.href} aria-current={itemActive ? "page" : undefined} className={`inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md px-3 text-xs font-medium ${itemActive ? previewMode ? "bg-[#eef0ff] text-[#373dbb]" : "bg-[#dcefe9] text-[#087f76]" : "text-[#53627a] hover:bg-[#f6f7fb]"}`}><Icon className="h-4 w-4" aria-hidden="true" />{item.label}</Link>;
            })}
          </nav>}

          <div className="bg-white px-5 py-7 sm:px-8 sm:py-8">
            <div className="mb-6">
              <p className="text-xs font-medium text-[#373dbb]">{previewMode ? "Learner experience" : "Study by topic"}</p>
              <h1 className="mt-1 text-[26px] font-semibold leading-tight text-[#101a2e] sm:text-[30px]">{previewMode ? selectedCourse?.name.replaceAll("_", " ") ?? "Learner preview" : selectedCourse?.name.replaceAll("_", " ") ?? "Your courses"}</h1>
              <p className="mt-1.5 text-sm text-[#65748b]">{previewMode ? selectedCourse ? "Preview this course’s published lessons as learners see them." : "Choose a course to preview its published lessons." : selectedCourse ? "Choose a lesson to continue learning." : "Select a course to view its lessons."}</p>
            </div>
            {previewMode ? selectedCourse ? (
              <div>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-sm font-semibold text-[#26344b]">Course lessons</h2><p className="mt-1 text-xs text-[#718096]">{selectedCourse.lessons.length} published {selectedCourse.lessons.length === 1 ? "lesson" : "lessons"}</p></div><button type="button" onClick={() => setSelectedCourseId("")} className="inline-flex min-h-9 items-center gap-2 rounded-md border border-[#d8e0ed] bg-white px-3 text-xs font-semibold text-[#52627a] transition hover:border-[#b9c1ec] hover:text-[#373dbb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb] focus-visible:ring-offset-2"><ArrowLeft className="h-4 w-4" aria-hidden="true" />Back to courses</button></div>
                <div className="overflow-hidden rounded-lg border border-[#dbe3ef] bg-white">
                  <div className="overflow-x-auto"><table className="w-full table-fixed text-left text-xs"><thead className="bg-[#edf2fb] text-[10px] font-semibold uppercase text-[#526b8b]"><tr><th className="w-[48%] px-3 py-3 sm:px-4">Lesson</th><th className="w-[27%] px-3 py-3 sm:px-4">Section</th><th className="hidden w-[12%] px-3 py-3 sm:table-cell sm:px-4">Order</th><th className="w-[25%] px-3 py-3 text-right sm:w-[13%] sm:px-4">Open</th></tr></thead><tbody className="divide-y divide-[#edf0f5]">{selectedCourse.lessons.slice().sort((a, b) => a.order - b.order || a.title.localeCompare(b.title)).map((lesson) => <tr key={lesson.id} className="bg-white hover:bg-[#f8faff]"><td className="px-3 py-3 sm:px-4"><span className="block truncate font-semibold text-[#172033]">{lesson.title}</span><span className="mt-1 block truncate text-[10px] text-[#718096]">{lesson.content}</span></td><td className="truncate px-3 py-3 text-[#53627a] sm:px-4">{lesson.group}</td><td className="hidden px-3 py-3 text-[#718096] sm:table-cell sm:px-4">{lesson.order}</td><td className="px-3 py-3 text-right sm:px-4"><Link href={`/lessons/${lesson.category_id}/${lesson.slug}?course=${encodeURIComponent(selectedCourseId)}`} aria-label={`Preview lesson: ${lesson.title}`} className="inline-flex min-h-8 items-center gap-1 rounded-md border border-[#d5dced] px-2.5 text-[11px] font-semibold text-[#373dbb] hover:border-[#aab2ef] hover:bg-[#f5f6ff]"><span className="hidden sm:inline">Open lesson</span><ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link></td></tr>)}</tbody></table></div>
                </div>
              </div>
            ) : (
              <section aria-label="Courses available for preview">
                <div className="mb-3 flex items-center justify-between gap-3 text-xs text-[#65748b]"><h2 className="font-semibold text-[#26344b]">Your courses</h2><span>{previewCourses.length} {previewCourses.length === 1 ? "course" : "courses"}</span></div>
                {previewCourses.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {previewCourses.map((course) => (
                    <button key={course.id} type="button" onClick={() => setSelectedCourseId(course.id)} className="group flex min-h-[142px] flex-col overflow-hidden rounded-lg border border-[#d9e1ed] bg-white text-left shadow-sm transition hover:border-[#aeb8ed] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb] focus-visible:ring-offset-2">
                      <span className="flex w-full items-center justify-between gap-3 border-b border-[#dfe7f2] bg-[#f1f5fb] px-3.5 py-2.5"><span className="grid h-8 w-8 place-items-center rounded-md bg-white text-[#526b8b] shadow-sm"><BookOpen className="h-4 w-4" aria-hidden="true" /></span><span className="truncate text-[10px] font-semibold uppercase text-[#607b9f]">{course.course_category}</span></span>
                      <span className="flex flex-1 flex-col px-3.5 py-3"><span className="line-clamp-1 text-sm font-semibold text-[#172033]">{course.name.replaceAll("_", " ")}</span><span className="mt-1 line-clamp-2 text-[11px] leading-4 text-[#718096]">{course.description}</span><span className="mt-auto flex items-center justify-between gap-2 pt-3"><span className="text-[10px] text-[#65748b]">{course.lessons.length} {course.lessons.length === 1 ? "lesson" : "lessons"}</span><span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#373dbb]">Preview<ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" aria-hidden="true" /></span></span></span>
                    </button>
                  ))}
                </div> : <div className="rounded-md border border-dashed border-[#d7deea] bg-white px-6 py-12 text-center"><BookOpen className="mx-auto h-6 w-6 text-[#8794aa]" aria-hidden="true" /><h3 className="mt-3 text-sm font-semibold text-[#172033]">No courses to preview</h3><p className="mt-1 text-xs text-[#718096]">Courses with published lessons will appear here.</p></div>}
              </section>
            ) : selectedCourse ? (
              <section>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div><h2 className="text-sm font-semibold text-[#26344b]">Course lessons</h2><p className="mt-1 text-xs text-[#718096]">{selectedCourse.lessons.length} available {selectedCourse.lessons.length === 1 ? "lesson" : "lessons"}</p></div>
                  <button type="button" onClick={() => setSelectedCourseId("")} className="inline-flex min-h-9 items-center gap-2 rounded-md border border-[#d8e0ed] bg-white px-3 text-xs font-semibold text-[#52627a] transition hover:border-[#b9c1ec] hover:text-[#373dbb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb] focus-visible:ring-offset-2"><ArrowLeft className="h-4 w-4" aria-hidden="true" />Back to courses</button>
                </div>
                <div className="overflow-hidden rounded-lg border border-[#dbe3ef] bg-white">
                  <div className="overflow-x-auto"><table className="w-full table-fixed text-left text-xs"><thead className="bg-[#edf2fb] text-[10px] font-semibold uppercase text-[#526b8b]"><tr><th className="w-[48%] px-3 py-3 sm:px-4">Lesson</th><th className="w-[27%] px-3 py-3 sm:px-4">Section</th><th className="hidden w-[12%] px-3 py-3 sm:table-cell sm:px-4">Order</th><th className="w-[25%] px-3 py-3 text-right sm:w-[13%] sm:px-4">Open</th></tr></thead><tbody className="divide-y divide-[#edf0f5]">{selectedCourse.lessons.slice().sort((a, b) => a.order - b.order || a.title.localeCompare(b.title)).map((lesson) => <tr key={lesson.id} className="bg-white hover:bg-[#f8faff]"><td className="px-3 py-3 sm:px-4"><span className="block truncate font-semibold text-[#172033]">{lesson.title}</span><span className="mt-1 block truncate text-[10px] text-[#718096]">{lesson.content}</span></td><td className="truncate px-3 py-3 text-[#53627a] sm:px-4">{lesson.group}</td><td className="hidden px-3 py-3 text-[#718096] sm:table-cell sm:px-4">{lesson.order}</td><td className="px-3 py-3 text-right sm:px-4"><Link href={`/lessons/${lesson.category_id}/${lesson.slug}?course=${encodeURIComponent(selectedCourse.id)}`} aria-label={`Open lesson: ${lesson.title}`} className="inline-flex min-h-8 items-center gap-1 rounded-md border border-[#d5dced] px-2.5 text-[11px] font-semibold text-[#373dbb] hover:border-[#aab2ef] hover:bg-[#f5f6ff]"><span className="hidden sm:inline">Open lesson</span><ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link></td></tr>)}</tbody></table></div>
                </div>
              </section>
            ) : (
              <section aria-label="Your courses">
                <div className="mb-3 flex items-center justify-between gap-3 text-xs text-[#65748b]"><h2 className="font-semibold text-[#26344b]">Courses with lessons</h2><span>{previewCourses.length} {previewCourses.length === 1 ? "course" : "courses"}</span></div>
                {previewCourses.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{previewCourses.map((course) => <button key={course.id} type="button" onClick={() => setSelectedCourseId(course.id)} className="group flex min-h-[142px] flex-col overflow-hidden rounded-lg border border-[#d9e1ed] bg-white text-left shadow-sm transition hover:border-[#aeb8ed] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb] focus-visible:ring-offset-2"><span className="flex w-full items-center justify-between gap-3 border-b border-[#dfe7f2] bg-[#f1f5fb] px-3.5 py-2.5"><span className="grid h-8 w-8 place-items-center rounded-md bg-white text-[#526b8b] shadow-sm"><BookOpen className="h-4 w-4" aria-hidden="true" /></span><span className="truncate text-[10px] font-semibold uppercase text-[#607b9f]">{course.course_category}</span></span><span className="flex flex-1 flex-col px-3.5 py-3"><span className="line-clamp-1 text-sm font-semibold text-[#172033]">{course.name.replaceAll("_", " ")}</span><span className="mt-1 line-clamp-2 text-[11px] leading-4 text-[#718096]">{course.description}</span><span className="mt-auto flex items-center justify-between gap-2 pt-3"><span className="text-[10px] text-[#65748b]">{course.lessons.length} {course.lessons.length === 1 ? "lesson" : "lessons"}</span><span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#373dbb]">View lessons<ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" aria-hidden="true" /></span></span></span></button>)}</div> : <div className="rounded-md border border-dashed border-[#d7deea] bg-white px-6 py-12 text-center"><BookOpen className="mx-auto h-6 w-6 text-[#8794aa]" aria-hidden="true" /><h3 className="mt-3 text-sm font-semibold text-[#172033]">No courses with lessons yet</h3><p className="mt-1 text-xs text-[#718096]">Published course lessons will appear here.</p></div>}
              </section>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
