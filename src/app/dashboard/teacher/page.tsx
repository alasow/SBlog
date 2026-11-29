import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  BookOpenCheck,
  Compass,
  FilePlus2,
  Layers3,
  LibraryBig,
  PlayCircle,
} from "lucide-react";
import SarmadLogo from "@/components/SarmadLogo";
import WorkspaceLogoutButton from "@/components/WorkspaceLogoutButton";
import categories from "@/data/categories.json";
import lessons from "@/data/lessons.json";
import { requirePermission } from "@/lib/requirePermission";

const navigation = [
  { label: "Overview", href: "/dashboard/teacher", icon: Compass, active: true },
  { label: "Lesson builder", href: "/dashboard/teacher/lesson-builder", icon: FilePlus2 },
  { label: "Course catalog", href: "/courses", icon: LibraryBig },
  { label: "Learner preview", href: "/lessons", icon: PlayCircle },
];

export default async function TeacherDashboard() {
  const session = await requirePermission("dashboard.teacher");
  const displayName = session.user.fullname?.trim() || session.user.email;
  const givenName = displayName.split(/[\s@]/)[0] || "Teacher";
  const initials = displayName
    .split(/[\s@]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
  const groupCount = new Set(lessons.map((lesson) => `${lesson.category_id}:${lesson.group}`)).size;
  const subjectLessons = categories.map((category) => ({
    ...category,
    displayName: category.name.replaceAll("_", " "),
    lessonCount: lessons.filter((lesson) => lesson.category_id === category.id).length,
  }));

  return (
    <main className="min-h-[calc(100vh-56px)] bg-[#f5f7fc] text-[#0f172a]">
      <div className="mx-auto min-h-[calc(100vh-56px)] max-w-[1600px] overflow-hidden bg-white lg:m-5 lg:grid lg:grid-cols-[255px_minmax(0,1fr)] lg:rounded-xl lg:border lg:border-[#e1e7f0]">
        <aside className="hidden border-r border-[#e1e7f0] bg-white lg:flex lg:flex-col">
          <div className="px-7 py-6"><SarmadLogo variant="light" /></div>
          <p className="px-7 pb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8491a7]">Teacher workspace</p>
          <nav aria-label="Teacher navigation" className="grid gap-1 px-3">
            {navigation.map(({ label, href, icon: Icon, active }) => (
              <Link key={label} href={href} aria-current={active ? "page" : undefined} className={`flex min-h-11 items-center gap-3 rounded-md px-3 text-sm transition-colors ${active ? "bg-[#eef0ff] font-semibold text-[#373dbb]" : "text-[#53627a] hover:bg-[#f6f7fb] hover:text-[#373dbb]"}`}>
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />{label}
              </Link>
            ))}
          </nav>
          <div className="mt-auto border-t border-[#e7ebf2] px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#eef0ff] text-sm font-semibold text-[#373dbb]">{initials}</span>
              <span className="min-w-0"><span className="block truncate text-sm font-semibold text-[#162033]">{displayName}</span><span className="block text-xs text-[#718096]">Teacher</span><WorkspaceLogoutButton compact /></span>
            </div>
          </div>
        </aside>

        <div className="min-w-0">
          <header className="flex min-h-[68px] items-center justify-between gap-3 border-b border-[#e1e7f0] bg-white px-4 sm:px-7">
            <div className="flex min-w-0 items-center gap-2 text-sm text-[#65748b]">
              <span className="lg:hidden"><SarmadLogo variant="light" small /></span>
              <span className="hidden sm:inline">Teaching</span><span className="hidden text-[#a8b2c2] sm:inline">/</span><span className="truncate font-medium text-[#172033]">Overview</span>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Link href="/dashboard/teacher/lesson-builder" className="inline-flex min-h-9 items-center gap-2 rounded-md bg-[#373dbb] px-3 text-xs font-semibold text-white transition hover:bg-[#2e34a4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb] focus-visible:ring-offset-2 sm:px-4 sm:text-sm">
                <FilePlus2 className="h-4 w-4" aria-hidden="true" /><span>Create lesson</span>
              </Link>
              <WorkspaceLogoutButton />
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#eef0ff] text-xs font-semibold text-[#373dbb]" aria-label={`Signed in as ${displayName}`}>{initials}</span>
            </div>
          </header>

          <nav aria-label="Teacher navigation" className="flex gap-1 overflow-x-auto border-b border-[#e7ebf2] bg-white px-3 py-2 lg:hidden">
            {navigation.map(({ label, href, icon: Icon, active }) => (
              <Link key={label} href={href} aria-current={active ? "page" : undefined} className={`inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md px-2.5 text-xs font-medium ${active ? "bg-[#eef0ff] text-[#373dbb]" : "text-[#53627a] hover:bg-[#f6f7fb]"}`}>
                <Icon className="h-4 w-4" aria-hidden="true" />{label}
              </Link>
            ))}
          </nav>

          <div className="px-5 py-6 sm:px-8 sm:py-8">
            <section className="relative mb-6 overflow-hidden rounded-lg bg-[#f5f6ff] px-5 py-5 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:px-7 sm:py-6">
              <div className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-[#f2b84b]" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#373dbb]">Your teaching workspace</p>
                <h1 className="mt-1 text-[26px] font-semibold leading-tight text-[#101a2e] sm:text-[30px]">Welcome back, {givenName}</h1>
                <p className="mt-1.5 max-w-xl text-sm leading-6 text-[#65748b]">Build clear lessons, organize subject content, and preview what learners see.</p>
              </div>
              <div className="mt-4 flex shrink-0 flex-wrap gap-2 sm:mt-0">
                <Link href="/dashboard/teacher/lesson-builder" className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#373dbb] px-3.5 text-sm font-semibold text-white transition hover:bg-[#2e34a4]"><FilePlus2 className="h-4 w-4" aria-hidden="true" />Create content</Link>
                <Link href="/lessons" className="inline-flex min-h-10 items-center gap-2 rounded-md border border-[#cfd6ea] bg-white px-3.5 text-sm font-semibold text-[#465570] transition hover:border-[#aab2ef] hover:text-[#373dbb]"><PlayCircle className="h-4 w-4" aria-hidden="true" />Preview</Link>
              </div>
            </section>

            <section aria-label="Teaching content summary" className="mb-7 grid gap-3 sm:grid-cols-3">
              <Stat icon={LibraryBig} label="Subjects" value={categories.length} detail="In the course library" />
              <Stat icon={BookOpenCheck} label="Lesson articles" value={lessons.length} detail="Available to learners" />
              <Stat icon={Layers3} label="Learning groups" value={groupCount} detail="Organized by topic" />
            </section>

            <section aria-labelledby="subjects-title">
              <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 id="subjects-title" className="text-lg font-semibold text-[#172033]">Your subjects</h2>
                  <p className="mt-1 text-sm text-[#65748b]">Browse the existing course content and continue building.</p>
                </div>
                <Link href="/dashboard/teacher/lesson-builder" className="inline-flex items-center gap-1 text-sm font-medium text-[#373dbb] hover:underline">Open lesson builder<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {subjectLessons.map((subject) => (
                  <article key={subject.id} className="flex min-h-[150px] flex-col rounded-lg border border-[#dfe5ef] bg-white p-4 transition-colors hover:border-[#b9c1ec]">
                    <div className="flex items-start justify-between gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-[#eef0ff] text-[#373dbb]"><BookOpen className="h-5 w-5" aria-hidden="true" /></span>
                      <span className="rounded-full bg-[#f5f6fa] px-2.5 py-1 text-[11px] font-medium text-[#65748b]">{subject.course_category}</span>
                    </div>
                    <h3 className="mt-3 text-sm font-semibold text-[#172033]">{subject.displayName}</h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#718096]">{subject.description}</p>
                    <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                      <span className="text-xs text-[#65748b]">{subject.lessonCount} {subject.lessonCount === 1 ? "lesson" : "lessons"}</span>
                      {subject.lessonCount ? (
                        <Link href={`/lessons/${subject.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-[#373dbb] hover:underline">Preview<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
                      ) : (
                        <Link href="/dashboard/teacher/lesson-builder" className="inline-flex items-center gap-1 text-xs font-semibold text-[#373dbb] hover:underline">Add lessons<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}

function Stat({ icon: Icon, label, value, detail }: { icon: typeof BookOpen; label: string; value: number; detail: string }) {
  return (
    <article className="rounded-lg border border-[#dfe5ef] bg-white px-4 py-4">
      <div className="flex items-center justify-between gap-2 text-xs text-[#65748b]"><span>{label}</span><Icon className="h-[18px] w-[18px] text-[#71819b]" aria-hidden="true" /></div>
      <p className="mt-2 text-[26px] font-semibold leading-none text-[#111c32]">{value}</p>
      <p className="mt-2 text-xs text-[#718096]">{detail}</p>
    </article>
  );
}
