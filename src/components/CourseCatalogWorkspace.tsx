import Link from "next/link";
import {
  BookOpen,
  BookOpenCheck,
  Compass,
  FilePlus2,
  LibraryBig,
  PlayCircle,
} from "lucide-react";
import SarmadLogo from "@/components/SarmadLogo";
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
  const navigation = role === "student"
    ? [
        { label: "Overview", href: "/dashboard/student", icon: Compass },
        { label: "My courses", href: "/my-courses", icon: BookOpen },
        { label: "Course catalog", href: "/courses", icon: LibraryBig, active: true },
        { label: "Lessons", href: "/lessons", icon: BookOpenCheck },
      ]
    : role === "teacher"
    ? [
        { label: "Overview", href: "/dashboard/teacher", icon: Compass },
        { label: "Lesson builder", href: "/dashboard/teacher/lesson-builder", icon: FilePlus2 },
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
    : { href: role === "teacher" ? "/dashboard/teacher/lesson-builder" : "/dashboard/admin/lesson-builder", label: role === "teacher" ? "Lesson builder" : "Manage courses", icon: FilePlus2 };
  const PrimaryIcon = primaryLink.icon;
  const initials = displayName
    .split(/[\s@]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <main className="min-h-[calc(100vh-56px)] bg-[#f5f7fc] text-[#0f172a]">
      <div className="mx-auto min-h-[calc(100vh-56px)] max-w-[1600px] overflow-hidden bg-white lg:m-5 lg:grid lg:grid-cols-[255px_minmax(0,1fr)] lg:rounded-xl lg:border lg:border-[#e1e7f0]">
        <aside className="hidden border-r border-[#e1e7f0] bg-white lg:flex lg:flex-col">
          <div className="px-7 py-6"><SarmadLogo variant="light" /></div>
          <p className="px-7 pb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8491a7]">{workspaceLabel}</p>
          <nav aria-label={`${workspaceLabel} navigation`} className="grid gap-1 px-3">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.label} href={item.href} aria-current={item.active ? "page" : undefined} className={`flex min-h-11 items-center gap-3 rounded-md px-3 text-sm transition-colors ${item.active ? "bg-[#eef0ff] font-semibold text-[#373dbb]" : "text-[#53627a] hover:bg-[#f6f7fb] hover:text-[#373dbb]"}`}>
                  <Icon className="h-[18px] w-[18px]" aria-hidden="true" />{item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-auto border-t border-[#e7ebf2] px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#eef0ff] text-sm font-semibold text-[#373dbb]">{initials}</span>
              <span className="min-w-0"><span className="block truncate text-sm font-semibold text-[#162033]">{displayName}</span><span className="text-xs text-[#718096]">{role === "admin" ? "Administrator" : role === "teacher" ? "Teacher" : "Student"}</span></span>
            </div>
          </div>
        </aside>

        <div className="min-w-0">
          <header className="flex min-h-[68px] items-center justify-between gap-4 border-b border-[#e1e7f0] bg-white px-5 sm:px-8">
            <div className="flex min-w-0 items-center gap-2 text-sm text-[#65748b]">
              <span className="lg:hidden"><SarmadLogo variant="light" small /></span>
              <span className="hidden sm:inline">{breadcrumb}</span><span className="hidden sm:inline text-[#a8b2c2]">/</span><span className="truncate">Course catalog</span>
            </div>
            <Link href={primaryLink.href} className="inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md border border-[#cfd6ea] px-3.5 text-xs font-semibold text-[#373dbb] transition hover:bg-[#f5f6ff] sm:px-4 sm:text-sm">
              <PrimaryIcon className="h-4 w-4" aria-hidden="true" /><span>{primaryLink.label}</span>
            </Link>
          </header>

          <nav aria-label={`${workspaceLabel} navigation`} className="flex gap-1 overflow-x-auto border-b border-[#e7ebf2] bg-white px-4 py-2 lg:hidden">
            {navigation.map((item) => {
              const Icon = item.icon;
              return <Link key={item.href} href={item.href} aria-current={item.active ? "page" : undefined} className={`inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md px-3 text-xs font-medium ${item.active ? "bg-[#eef0ff] text-[#373dbb]" : "text-[#53627a] hover:bg-[#f6f7fb]"}`}><Icon className="h-4 w-4" aria-hidden="true" />{item.label}</Link>;
            })}
          </nav>

          <div className="px-5 py-7 sm:px-8 sm:py-8">
            <div className="mb-6">
              <p className="text-xs font-medium text-[#373dbb]">{role === "student" ? "Find your next course" : "Explore the course library"}</p>
              <h1 className="mt-1 text-[26px] font-semibold leading-tight text-[#101a2e] sm:text-[30px]">Course catalog</h1>
              <p className="mt-1.5 text-sm text-[#65748b]">{role === "student" ? "Explore subjects and choose a course that fits your learning goals." : "Browse published courses, inspect their details, and preview the learner experience."}</p>
            </div>
            <StudentCourseCatalogGrid courses={courses} viewerRole={role} />
          </div>
        </div>
      </div>
    </main>
  );
}
