"use client";

import Link from "next/link";
import {
  BookOpen,
  Compass,
  FilePlus2,
  Layers3,
  ClipboardList,
  BarChart3,
  LibraryBig,
  PlayCircle,
  ArrowLeft,
} from "lucide-react";
import SarmadLogo from "@/components/SarmadLogo";
import TeacherWorkspaceChrome from "@/components/TeacherWorkspaceChrome";
import TeacherSidebarControl, { useTeacherSidebarCollapsed } from "@/components/TeacherSidebarControl";
import { StudentSidebarToggle, studentWorkspaceNavigation, useStudentSidebarCollapsed } from "@/components/StudentWorkspaceShell";
import StudentWorkspaceChrome from "@/components/StudentWorkspaceChrome";
import StudentCourseCatalogGrid from "@/components/StudentCourseCatalogGrid";
import type { CourseAccessRow } from "@/lib/course-access";

type WorkspaceRole = "student" | "teacher" | "admin";

export default function CourseCatalogWorkspace({
  courses,
  displayName,
  role,
}: {
  courses: CourseAccessRow[];
  displayName: string;
  role: WorkspaceRole;
}) {
  const teacherSidebar = useTeacherSidebarCollapsed();
  const studentSidebar = useStudentSidebarCollapsed();
  const collapsed = role === "teacher" ? teacherSidebar.collapsed : role === "student" ? studentSidebar.collapsed : false;
  const navigation = role === "student"
    ? studentWorkspaceNavigation.map((item) => ({ ...item, active: item.label === "Course catalog" }))
    : role === "teacher"
    ? [
        { label: "Overview", href: "/dashboard/teacher", icon: Compass },
        { label: "Lesson builder", href: "/dashboard/teacher/lesson-builder", icon: FilePlus2 },
        { label: "Curriculum", href: "/dashboard/teacher/curriculum", icon: Layers3 },
        { label: "Coursework", href: "/dashboard/teacher/assignments", icon: ClipboardList },
        { label: "Progress & results", href: "/dashboard/teacher/progress", icon: BarChart3 },
        { label: "Course catalog", href: "/courses", icon: LibraryBig, active: true },
        { label: "Learner preview", href: "/lessons", icon: PlayCircle },
      ]
    : [
        { label: "Overview", href: "/dashboard/admin", icon: Compass },
        { label: "Lesson builder", href: "/dashboard/admin/lesson-builder", icon: FilePlus2 },
        { label: "Course catalog", href: "/courses", icon: LibraryBig, active: true },
        { label: "Learner preview", href: "/lessons", icon: PlayCircle },
      ];
  const workspaceLabel = role === "student" ? "Student workspace" : role === "teacher" ? "Teacher workspace" : "Admin workspace";
  const breadcrumb = role === "student" ? "My learning" : role === "teacher" ? "Teaching" : "Administration";
  const primaryLink = role === "student"
    ? { href: "/my-courses", label: "My courses", icon: BookOpen }
    : role === "teacher"
    ? { href: "/dashboard/teacher", label: "Teaching workspace", icon: ArrowLeft }
    : { href: "/dashboard/admin/lesson-builder", label: "Manage courses", icon: FilePlus2 };
  const PrimaryIcon = primaryLink.icon;
  const initials = displayName
    .split(/[\s@]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <main className="min-h-[calc(100vh-56px)] bg-[#f5f7fc] text-[#0f172a]">
      {role === "teacher" && <TeacherWorkspaceChrome displayName={displayName} current="Course catalog" />}
      {role === "student" && <StudentWorkspaceChrome displayName={displayName} current="Course catalog" />}
      <div className={`mx-auto min-h-[calc(100vh-104px)] max-w-[1600px] overflow-clip bg-white lg:mx-5 lg:mb-5 lg:grid ${role !== "admin" && collapsed ? "lg:grid-cols-[68px_minmax(0,1fr)]" : "lg:grid-cols-[255px_minmax(0,1fr)]"} lg:rounded-xl lg:border lg:border-[#e1e7f0]`}>
        <aside className={`hidden border-r-2 shadow-[2px_0_10px_rgba(15,23,42,0.05)] lg:flex lg:flex-col ${role === "student" ? "border-[#c5ddd6] bg-[#eef7f4]" : "border-[#bdcbe0] bg-[#f4f7fc]"} ${role !== "admin" && collapsed ? "items-center" : ""}`}>
          <div className={`relative flex w-full items-center ${role !== "admin" && collapsed ? "justify-center py-4" : "justify-between px-6 py-6"}`}>{(role === "admin" || !collapsed) && <SarmadLogo variant="light" />}{role === "teacher" && <TeacherSidebarControl collapsed={collapsed} onClick={teacherSidebar.toggle} />}{role === "student" && <StudentSidebarToggle collapsed={collapsed} onClick={studentSidebar.toggle} />}</div>
          {(role === "admin" || !collapsed) && <p className={`px-7 pb-3 text-[11px] font-semibold uppercase tracking-[0.08em] ${role === "student" ? "text-[#648078]" : "text-[#8491a7]"}`}>{workspaceLabel}</p>}
          <nav aria-label={`${workspaceLabel} navigation`} className={`grid w-full gap-1 ${role !== "admin" && collapsed ? "px-2" : "px-3"}`}>
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.label} href={item.href} title={role !== "admin" && collapsed ? item.label : undefined} aria-label={role !== "admin" && collapsed ? item.label : undefined} aria-current={item.active ? "page" : undefined} className={`flex min-h-11 items-center rounded-md text-sm transition-colors ${role !== "admin" && collapsed ? "justify-center px-1" : "gap-3 px-3"} ${item.active ? role === "student" ? "bg-[#dcefe9] font-semibold text-[#087f76]" : "bg-[#eef0ff] font-semibold text-[#373dbb]" : role === "student" ? "text-[#4c6861] hover:bg-[#e4f2ee] hover:text-[#087f76]" : "text-[#53627a] hover:bg-[#f6f7fb] hover:text-[#373dbb]"}`}>
                  <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />{!(role !== "admin" && collapsed) && item.label}
                </Link>
              );
            })}
          </nav>
          <div className={`mt-auto w-full border-t border-[#e7ebf2] py-4 ${role !== "admin" && collapsed ? "px-2" : "px-5"}`}>
            <div className="flex items-center gap-3">
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-semibold ${role === "student" ? "bg-[#dcefe9] text-[#087f76]" : "bg-[#eef0ff] text-[#373dbb]"}`}>{initials}</span>
              {!(role !== "admin" && collapsed) && <span className="min-w-0"><span className="block truncate text-sm font-semibold text-[#162033]">{displayName}</span><span className="text-xs text-[#718096]">{role === "admin" ? "Administrator" : role === "teacher" ? "Teacher" : "Student"}</span></span>}
            </div>
          </div>
        </aside>

        <div className="min-w-0">
          {role === "admin" && (
            <header className="flex min-h-[68px] items-center justify-between gap-4 border-b border-[#e1e7f0] bg-white px-5 sm:px-8">
              <div className="flex min-w-0 items-center gap-2 text-sm text-[#65748b]">
                <span className="lg:hidden"><SarmadLogo variant="light" small /></span>
                <span className="hidden sm:inline">{breadcrumb}</span><span className="hidden text-[#a8b2c2] sm:inline">/</span><span className="truncate">Course catalog</span>
              </div>
              <Link href={primaryLink.href} className="inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md border border-[#cfd6ea] px-3.5 text-xs font-semibold text-[#373dbb] transition hover:bg-[#f5f6ff] sm:px-4 sm:text-sm">
                <PrimaryIcon className="h-4 w-4" aria-hidden="true" /><span>{primaryLink.label}</span>
              </Link>
            </header>
          )}

          {role === "admin" && <nav aria-label={`${workspaceLabel} navigation`} className="flex gap-1 overflow-x-auto border-b border-[#e7ebf2] bg-white px-4 py-2 lg:hidden">
            {navigation.map((item) => {
              const Icon = item.icon;
              return <Link key={item.href} href={item.href} aria-current={item.active ? "page" : undefined} className={`inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md px-3 text-xs font-medium ${item.active ? "bg-[#eef0ff] text-[#373dbb]" : "text-[#53627a] hover:bg-[#f6f7fb]"}`}><Icon className="h-4 w-4" aria-hidden="true" />{item.label}</Link>;
            })}
          </nav>}

          <div className="px-5 py-7 sm:px-8 sm:py-8">
            <div className="mb-6">
              <p className="text-xs font-medium text-[#373dbb]">{role === "student" ? "Find your next course" : "Explore the course library"}</p>
              <h1 className="mt-1 text-xl font-semibold leading-tight text-[#101a2e]">Courses</h1>
              <p className="mt-1.5 text-sm text-[#65748b]">{role === "student" ? "Explore subjects and choose a course that fits your learning goals." : "Browse published courses, inspect their details, and preview the learner experience."}</p>
            </div>
            <StudentCourseCatalogGrid courses={courses} viewerRole={role} />
          </div>
        </div>
      </div>
    </main>
  );
}
