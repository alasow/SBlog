import Link from "next/link";
import { BookOpen, BookOpenCheck, Compass, LibraryBig } from "lucide-react";
import SarmadLogo from "@/components/SarmadLogo";
import StudentLessonLibrary from "@/components/StudentLessonLibrary";
import type { LessonLibraryItem } from "@/components/StudentLessonLibrary";

const navigation = [
  { label: "Overview", href: "/dashboard/student", icon: Compass },
  { label: "My courses", href: "/my-courses", icon: BookOpen },
  { label: "Course catalog", href: "/courses", icon: LibraryBig },
  { label: "Lessons", href: "/lessons", icon: BookOpenCheck, active: true },
];

export default function StudentLessonLibraryWorkspace({
  lessons,
  displayName,
}: {
  lessons: LessonLibraryItem[];
  displayName: string;
}) {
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
          <p className="px-7 pb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8491a7]">Student workspace</p>
          <nav aria-label="Student navigation" className="grid gap-1 px-3">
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
              <span className="min-w-0"><span className="block truncate text-sm font-semibold text-[#162033]">{displayName}</span><span className="text-xs text-[#718096]">Student</span></span>
            </div>
          </div>
        </aside>

        <div className="min-w-0">
          <header className="flex min-h-[68px] items-center justify-between gap-4 border-b border-[#e1e7f0] bg-white px-5 sm:px-8">
            <div className="flex min-w-0 items-center gap-2 text-sm text-[#65748b]">
              <span className="lg:hidden"><SarmadLogo variant="light" small /></span>
              <span className="hidden sm:inline">My learning</span><span className="hidden sm:inline text-[#a8b2c2]">/</span><span className="truncate">Lessons</span>
            </div>
            <Link href="/courses" className="inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md bg-[#373dbb] px-3.5 text-xs font-semibold text-white transition hover:bg-[#2e34a4] sm:px-4 sm:text-sm">
              <LibraryBig className="h-4 w-4" aria-hidden="true" /><span>Course catalog</span>
            </Link>
          </header>

          <nav aria-label="Student navigation" className="flex gap-1 overflow-x-auto border-b border-[#e7ebf2] bg-white px-4 py-2 lg:hidden">
            {navigation.map((item) => {
              const Icon = item.icon;
              return <Link key={item.href} href={item.href} aria-current={item.active ? "page" : undefined} className={`inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md px-3 text-xs font-medium ${item.active ? "bg-[#eef0ff] text-[#373dbb]" : "text-[#53627a] hover:bg-[#f6f7fb]"}`}><Icon className="h-4 w-4" aria-hidden="true" />{item.label}</Link>;
            })}
          </nav>

          <div className="px-5 py-7 sm:px-8 sm:py-8">
            <div className="mb-6">
              <p className="text-xs font-medium text-[#373dbb]">Study by topic</p>
              <h1 className="mt-1 text-[26px] font-semibold leading-tight text-[#101a2e] sm:text-[30px]">Lesson library</h1>
              <p className="mt-1.5 text-sm text-[#65748b]">Browse published lessons across your subjects.</p>
            </div>
            <StudentLessonLibrary lessons={lessons} />
          </div>
        </div>
      </div>
    </main>
  );
}
