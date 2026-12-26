import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, ChevronDown, Circle, PlayCircle } from "lucide-react";
import SarmadLogo from "@/components/SarmadLogo";
import type { getOpenCourses } from "@/lib/server/open-courses";

type Course = Awaited<ReturnType<typeof getOpenCourses>>[number];

export default function PublicCourseReader({ course, lessonSlug, children }: {
  course: Course;
  lessonSlug: string;
  children: React.ReactNode;
}) {
  const index = course.lessons.findIndex((lesson) => lesson.slug === lessonSlug);
  const current = course.lessons[index];
  const previous = course.lessons[index - 1];
  const next = course.lessons[index + 1];
  const groups = [...new Set(course.lessons.map((lesson) => lesson.group))];
  const href = (slug: string) => `/open-courses/${encodeURIComponent(course.slug)}/${encodeURIComponent(slug)}`;

  const contents = <nav aria-label="Course contents" className="space-y-5 p-4">
    {groups.map((group, groupIndex) => <section key={group}>
      <h3 className="mb-2 px-2 text-xs font-semibold uppercase tracking-wide text-[#65748b]">{groupIndex + 1} · {group || "Lessons"}</h3>
      <div className="space-y-1">{course.lessons.filter((lesson) => lesson.group === group).map((lesson) => {
        const active = lesson.slug === lessonSlug;
        const Icon = active ? PlayCircle : Circle;
        return <Link key={lesson.slug} href={href(lesson.slug)} aria-current={active ? "page" : undefined} className={`flex min-h-10 items-center gap-2.5 rounded-md px-2 text-sm ${active ? "bg-[#eef0ff] font-semibold text-[#373dbb]" : "text-[#53627a] hover:bg-[#f5f6ff]"}`}>
          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />{lesson.title}
        </Link>;
      })}</div>
    </section>)}
  </nav>;

  return <div className="min-h-screen bg-[#f8faff] text-[#0f172a]">
    <header className="border-b border-[#dfe5ef] bg-white">
      <div className="mx-auto flex min-h-16 max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 sm:px-8">
        <SarmadLogo />
        <nav aria-label="Public navigation" className="flex items-center gap-4 text-sm font-medium text-[#53627a]">
          <Link href="/open-courses" className="hover:text-[#373dbb]">Open courses</Link>
          <Link href="/login" className="rounded-md border border-[#d5dced] px-3 py-2 hover:text-[#373dbb]">Sign in</Link>
        </nav>
      </div>
    </header>
    <div className="border-b border-[#dfe5ef] bg-white">
      <nav aria-label="Breadcrumb" className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-2 px-4 py-3 text-sm text-[#65748b] sm:px-8">
        <Link href="/open-courses" className="hover:text-[#373dbb]">Open courses</Link><span aria-hidden="true">/</span>
        <Link href={`/courses/${course.slug}`} className="hover:text-[#373dbb]">{course.title}</Link><span aria-hidden="true">/</span>
        <span aria-current="page" className="font-medium text-[#172033]">{current.title}</span>
      </nav>
    </div>
    <div className="mx-auto max-w-[1440px] lg:grid lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="hidden border-r border-[#dfe5ef] bg-white lg:block">
        <div className="flex min-h-16 items-center gap-2 border-b border-[#dfe5ef] px-5 text-sm font-semibold"><BookOpen className="h-5 w-5 text-[#373dbb]" aria-hidden="true" /> Course contents</div>
        {contents}
      </aside>
      <main className="min-w-0 px-4 py-5 sm:px-8 lg:px-10 lg:py-8">
        <details className="mb-5 rounded-md border border-[#dfe5ef] bg-white lg:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-semibold">Course contents <ChevronDown className="h-4 w-4" aria-hidden="true" /></summary>
          {contents}
        </details>
        <div className="mx-auto max-w-[800px]">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#373dbb]">{current.group} · Lesson {index + 1} of {course.lessons.length}</p>
          <article className="lesson-content">{children}</article>
          <nav aria-label="Lesson navigation" className="mt-8 flex items-center justify-between gap-3 border-t border-[#dfe5ef] pt-4">
            {previous ? <Link href={href(previous.slug)} className="inline-flex items-center gap-2 text-sm font-medium text-[#53627a] hover:text-[#373dbb]"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Previous lesson</Link> : <span />}
            {next ? <Link href={href(next.slug)} className="inline-flex items-center gap-2 rounded-md bg-[#373dbb] px-3 py-2 text-sm font-semibold text-white hover:bg-[#2e34a4]">Next lesson <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link> : <Link href={`/courses/${course.slug}`} className="text-sm font-medium text-[#373dbb]">Course overview</Link>}
          </nav>
        </div>
      </main>
    </div>
    <footer className="border-t border-[#dfe5ef] bg-white">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-[#65748b] sm:px-8">
        <span>Sarmad · Open learning</span>
        <div className="flex gap-4"><Link href="/open-courses" className="hover:text-[#373dbb]">Open courses</Link><Link href="/about" className="hover:text-[#373dbb]">About Sarmad</Link></div>
      </div>
    </footer>
  </div>;
}
