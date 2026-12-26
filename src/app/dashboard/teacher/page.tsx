import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  BookOpen,
  BookOpenCheck,
  Cloud,
  Code2,
  Database,
  FilePlus2,
  Layers3,
  LibraryBig,
  PlayCircle,
} from "lucide-react";
import TeacherDashboardShell from "@/components/TeacherDashboardShell";
import TeacherWorkspaceChrome from "@/components/TeacherWorkspaceChrome";
import categories from "@/data/categories.json";
import lessons from "@/data/lessons.json";
import { requirePermission } from "@/lib/requirePermission";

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
      <TeacherWorkspaceChrome displayName={displayName} current="Overview" />
      <TeacherDashboardShell displayName={displayName} initials={initials}>
          <div className="px-5 py-6 sm:px-8 sm:py-8">
            <section className="relative mb-5 overflow-hidden rounded-lg bg-[#f5f6ff] px-5 py-4 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:px-6 sm:py-5">
              <div className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-[#f2b84b]" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#373dbb]">Your teaching workspace</p>
                <h1 className="mt-1 text-[24px] font-semibold leading-tight text-[#101a2e] sm:text-[28px]">Welcome back, {givenName}</h1>
                <p className="mt-1 max-w-xl text-sm leading-5 text-[#65748b]">Build clear lessons, organize subject content, and preview what learners see.</p>
              </div>
              <div className="mt-4 flex shrink-0 flex-wrap gap-2 sm:mt-0">
                <Link href="/dashboard/teacher/lesson-builder" className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#373dbb] px-3.5 text-sm font-semibold text-white transition hover:bg-[#2e34a4]"><FilePlus2 className="h-4 w-4" aria-hidden="true" />Create content</Link>
                <Link href="/lessons" className="inline-flex min-h-10 items-center gap-2 rounded-md border border-[#cfd6ea] bg-white px-3.5 text-sm font-semibold text-[#465570] transition hover:border-[#aab2ef] hover:text-[#373dbb]"><PlayCircle className="h-4 w-4" aria-hidden="true" />Preview</Link>
              </div>
            </section>

            <section aria-label="Teaching content summary" className="mb-7 grid gap-3 sm:grid-cols-3">
              <Stat icon={LibraryBig} label="Subjects" value={categories.length} detail="In the course library" tone={{ card: "border-indigo-200/80 bg-indigo-50/55", icon: "bg-indigo-100/80 text-indigo-700" }} />
              <Stat icon={BookOpenCheck} label="Lesson articles" value={lessons.length} detail="Available to learners" tone={{ card: "border-teal-200/80 bg-teal-50/55", icon: "bg-teal-100/80 text-teal-700" }} />
              <Stat icon={Layers3} label="Learning groups" value={groupCount} detail="Organized by topic" tone={{ card: "border-blue-200/80 bg-blue-50/55", icon: "bg-blue-100/80 text-blue-700" }} />
            </section>

            <section aria-labelledby="subjects-title">
              <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 id="subjects-title" className="text-lg font-semibold text-[#172033]">Your subjects</h2>
                  <p className="mt-1 text-sm text-[#65748b]">Browse the existing course content and continue building.</p>
                </div>
                <Link href="/dashboard/teacher/lesson-builder" className="inline-flex items-center gap-1 text-sm font-medium text-[#373dbb] hover:underline">Open lesson builder<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {subjectLessons.map((subject) => {
                  const SubjectIcon = getSubjectIcon(subject.displayName);
                  const subjectTone = getSubjectTone(subject.displayName);
                  return (
                    <article key={subject.id} className="flex min-h-[190px] flex-col overflow-hidden rounded-lg border border-[#dbe3ef] bg-white shadow-sm transition-shadow hover:shadow-md">
                      <div className={`flex min-h-[68px] items-center justify-between gap-3 border-b px-4 py-3 ${subjectTone.header}`}>
                        <div className="flex min-w-0 items-center gap-3">
                          <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-md bg-white shadow-sm ${subjectTone.icon}`}>
                            <SubjectIcon className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <h3 className="min-w-0 truncate text-sm font-semibold text-[#172033]">{subject.displayName}</h3>
                        </div>
                        <span className="shrink-0 rounded-full border border-white/80 bg-white/75 px-2.5 py-1 text-[10px] font-medium text-[#53627a]">{subject.course_category}</span>
                      </div>
                      <div className="flex flex-1 flex-col p-4">
                        <p className="line-clamp-2 text-xs leading-5 text-[#718096]">{subject.description}</p>
                        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#edf0f5] pt-3">
                          <span className="text-xs text-[#65748b]">{subject.lessonCount} {subject.lessonCount === 1 ? "lesson" : "lessons"}</span>
                          {subject.lessonCount ? (
                            <Link href={`/lessons/${subject.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-[#373dbb] hover:underline">Preview<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
                          ) : (
                            <Link href="/dashboard/teacher/lesson-builder" className="inline-flex items-center gap-1 text-xs font-semibold text-[#373dbb] hover:underline">Add lessons<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
      </TeacherDashboardShell>
    </main>
  );
}

function Stat({ icon: Icon, label, value, detail, tone }: { icon: typeof BookOpen; label: string; value: number; detail: string; tone: { card: string; icon: string } }) {
  return (
    <article className={`flex min-h-[92px] items-center gap-3 rounded-lg border px-4 py-3 shadow-sm ${tone.card}`}>
      <span className="flex h-full shrink-0 items-center border-r border-slate-300/70 pr-3"><span className={`grid h-10 w-10 place-items-center rounded-md ${tone.icon}`}><Icon className="h-5 w-5" aria-hidden="true" /></span></span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-[#65748b]">{label}</p>
        <p className="mt-1 text-2xl font-bold leading-none text-[#111c32]">{value.toLocaleString()}</p>
        <p className="mt-2 border-t border-slate-300/60 pt-2 text-[11px] text-[#718096]">{detail}</p>
      </div>
    </article>
  );
}

function getSubjectIcon(name: string) {
  if (/database|data|sql|rdbms/i.test(name)) return Database;
  if (/cloud/i.test(name)) return Cloud;
  if (/program|python|technology|software/i.test(name)) return Code2;
  if (/math/i.test(name)) return Calculator;
  return BookOpen;
}

function getSubjectTone(name: string) {
  if (/database|data|sql|rdbms/i.test(name)) return { header: "border-teal-100 bg-teal-50/70", icon: "text-teal-700" };
  if (/cloud/i.test(name)) return { header: "border-sky-100 bg-sky-50/70", icon: "text-sky-700" };
  if (/program|python|technology|software/i.test(name)) return { header: "border-indigo-100 bg-indigo-50/70", icon: "text-indigo-700" };
  if (/math/i.test(name)) return { header: "border-amber-100 bg-amber-50/70", icon: "text-amber-700" };
  return { header: "border-blue-100 bg-blue-50/70", icon: "text-blue-700" };
}
