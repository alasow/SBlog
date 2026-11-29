"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  ChevronRight,
  Circle,
  CircleCheck,
  Compass,
  LibraryBig,
  ListChecks,
} from "lucide-react";
import CourseDetailActions from "@/components/CourseDetailActions";
import SarmadLogo from "@/components/SarmadLogo";
import type { CourseAccessRow } from "@/lib/course-access";
import type lessonsData from "@/data/lessons.json";

type CourseLesson = (typeof lessonsData)[number];

const navigation = [
  { label: "Overview", href: "/dashboard/student", icon: Compass },
  { label: "My courses", href: "/my-courses", icon: BookOpen },
  { label: "Course catalog", href: "/courses", icon: LibraryBig },
  { label: "Lessons", href: "/lessons", icon: BookOpenCheck },
];

export default function StudentCourseOverviewWorkspace({
  course,
  displayName,
  image,
  category,
  categoryId,
  lessons,
  canStart,
  userId,
}: {
  course: CourseAccessRow;
  displayName: string;
  image: string;
  category: string;
  categoryId: string;
  lessons: CourseLesson[];
  canStart: boolean;
  userId: string;
}) {
  const [readLessons, setReadLessons] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"curriculum" | "overview">("curriculum");
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(`sarmad-read-lessons:${userId}:${categoryId}`) ?? "[]");
      setReadLessons(Array.isArray(saved) ? saved.filter((slug): slug is string => typeof slug === "string") : []);
    } catch {
      setReadLessons([]);
    }
  }, [categoryId, userId]);

  const initials = displayName
    .split(/[\s@]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
  const groupedLessons = lessons.reduce<{ name: string; items: CourseLesson[] }[]>(
    (groups, lesson) => {
      const name = lesson.group || "Lessons";
      const group = groups.find((item) => item.name === name);
      if (group) group.items.push(lesson);
      else groups.push({ name, items: [lesson] });
      return groups;
    },
    [],
  );
  const courseHref = `/lessons/${categoryId || course.slug}`;
  const completedCount = lessons.filter((lesson) => readLessons.includes(lesson.slug)).length;
  const nextLesson = lessons.find((lesson) => !readLessons.includes(lesson.slug)) ?? lessons[0];
  const continueHref = nextLesson ? `/lessons/${categoryId}/${nextLesson.slug}` : courseHref;

  return (
    <main className="min-h-screen bg-[#f5f7fc] text-[#0f172a] lg:min-h-[calc(100vh-56px)]">
      <div className="mx-auto min-h-screen max-w-[1600px] overflow-hidden bg-white lg:m-5 lg:grid lg:min-h-[calc(100vh-96px)] lg:grid-cols-[255px_minmax(0,1fr)] lg:rounded-xl lg:border lg:border-[#e1e7f0]">
        <aside className="hidden border-r border-[#e1e7f0] bg-white lg:flex lg:flex-col">
          <div className="px-7 py-6"><SarmadLogo variant="light" /></div>
          <p className="px-7 pb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8491a7]">Student workspace</p>
          <nav aria-label="Student navigation" className="grid gap-1 px-3">
            {navigation.map(({ label, href, icon: Icon }) => (
              <Link key={label} href={href} aria-current={label === "My courses" ? "page" : undefined} className={`flex min-h-11 items-center gap-3 rounded-md px-3 text-sm transition-colors ${label === "My courses" ? "bg-[#eef0ff] font-semibold text-[#373dbb]" : "text-[#53627a] hover:bg-[#f6f7fb] hover:text-[#373dbb]"}`}>
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />{label}
              </Link>
            ))}
          </nav>
          <div className="mt-auto border-t border-[#e7ebf2] px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#eef0ff] text-sm font-semibold text-[#373dbb]">{initials}</span>
              <span className="min-w-0"><span className="block truncate text-sm font-semibold text-[#162033]">{displayName}</span><span className="text-xs text-[#718096]">Student</span></span>
            </div>
          </div>
        </aside>

        <div className="min-w-0">
          <header className="flex min-h-[68px] items-center justify-between gap-3 border-b border-[#e1e7f0] bg-white px-4 sm:px-7">
            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm text-[#65748b]">
              <span className="lg:hidden"><SarmadLogo variant="light" small /></span>
              <Link href="/my-courses" className="hidden shrink-0 hover:text-[#373dbb] sm:inline">My courses</Link>
              <ChevronRight className="hidden h-4 w-4 shrink-0 text-[#a8b2c2] sm:block" aria-hidden="true" />
              <span className="truncate font-medium text-[#172033]">{course.title}</span>
            </nav>
            <Link href="/courses" className="inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md border border-[#d5dced] px-3 text-xs font-semibold text-[#465570] hover:border-[#aab2ef] hover:text-[#373dbb] sm:text-sm">
              <LibraryBig className="h-4 w-4" aria-hidden="true" /><span className="hidden sm:inline">Course catalog</span><span className="sm:hidden">Catalog</span>
            </Link>
          </header>

          <nav aria-label="Student navigation" className="flex gap-1 overflow-x-auto border-b border-[#e7ebf2] bg-white px-3 py-2 lg:hidden">
            {navigation.map(({ label, href, icon: Icon }) => (
              <Link key={label} href={href} aria-current={label === "My courses" ? "page" : undefined} className={`inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md px-2.5 text-xs font-medium ${label === "My courses" ? "bg-[#eef0ff] text-[#373dbb]" : "text-[#53627a] hover:bg-[#f6f7fb]"}`}>
                <Icon className="h-4 w-4" aria-hidden="true" />{label}
              </Link>
            ))}
          </nav>

          <div className="min-w-0 bg-[#f7f9fd]">
            <section className="relative isolate min-h-[260px] overflow-hidden bg-[#10263a] px-5 py-7 text-white sm:px-8 lg:min-h-[270px] lg:px-10">
              <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_20%,rgba(55,61,187,.32),transparent_48%)]" />
              <div className="relative z-10 max-w-[min(100%,680px)] pb-2 lg:pr-[300px]">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#c6d4e1]">
                  <span className="rounded-full bg-white/10 px-2.5 py-1">{category}</span>
                  <span className="rounded-full bg-white/10 px-2.5 py-1">{course.access_label}</span>
                </div>
                <h1 className="mt-4 max-w-full text-[27px] font-semibold leading-tight text-white sm:text-[32px] lg:whitespace-nowrap">{course.title}</h1>
                {course.description && <p className="mt-3 max-w-[520px] text-sm leading-6 text-white/80 sm:text-base">{course.description}</p>}
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/80">
                  <span className="inline-flex items-center gap-2"><ListChecks className="h-4 w-4 text-[#f2b84b]" aria-hidden="true" />{lessons.length} {lessons.length === 1 ? "lesson" : "lessons"}</span>
                  <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#f2b84b]" aria-hidden="true" />{course.is_paid ? "Premium course" : "Free course"}</span>
                </div>
              </div>
              <div className="relative mt-5 h-[126px] overflow-hidden rounded-md border border-white/10 bg-[#183e50] sm:h-[155px] lg:absolute lg:bottom-0 lg:right-3 lg:mt-0 lg:h-[184px] lg:w-[min(310px,32%)] lg:rounded-md">
                <Image src={image} alt={`${course.title} course artwork`} fill priority sizes="(max-width: 1024px) 100vw, 310px" className="object-contain object-center lg:object-cover lg:object-center" />
              </div>
            </section>

            <div className="px-4 pb-8 sm:px-7 lg:px-8">
              <section aria-label="Your progress" className="flex flex-wrap items-center justify-between gap-4 border-b border-[#dfe5ef] py-4 sm:py-5">
                <div className="flex items-center gap-3">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-[#eef0ff] text-[#373dbb]"><BarChart3 className="h-5 w-5" aria-hidden="true" /></span>
                  <div>
                    <h2 className="text-sm font-semibold text-[#172033]">Your progress</h2>
                    <p className="text-xs text-[#65748b]">{completedCount} of {lessons.length} lessons complete</p>
                  </div>
                </div>
                {canStart ? (
                  <Link href={continueHref} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-[#373dbb] px-4 text-sm font-semibold text-white transition hover:bg-[#2e34a4]"><BookOpenCheck className="h-4 w-4" aria-hidden="true" />Continue learning</Link>
                ) : (
                  <CourseDetailActions courseId={course.id} title={course.title} price={course.price} isPaid={course.is_paid} canEnroll={course.can_enroll} signedIn />
                )}
              </section>

              <div className="grid gap-8 py-6 lg:grid-cols-[minmax(0,1.08fr)_minmax(260px,.92fr)] lg:gap-10">
                <section aria-labelledby="course-content-heading" className="min-w-0">
                  <h2 id="course-content-heading" className="text-xl font-semibold text-[#172033]">Course curriculum</h2>
                  <p className="mt-1 text-sm text-[#65748b]">Pick up where you left off or explore the next lesson.</p>
                  <div role="tablist" aria-label="Course details" className="mt-4 flex border-b border-[#dfe5ef]">
                    <button type="button" role="tab" aria-selected={activeTab === "curriculum"} onClick={() => setActiveTab("curriculum")} className={`min-h-10 border-b-2 px-3 text-sm font-semibold ${activeTab === "curriculum" ? "border-[#373dbb] text-[#373dbb]" : "border-transparent text-[#65748b] hover:text-[#373dbb]"}`}>Curriculum</button>
                    <button type="button" role="tab" aria-selected={activeTab === "overview"} onClick={() => setActiveTab("overview")} className={`min-h-10 border-b-2 px-3 text-sm font-medium ${activeTab === "overview" ? "border-[#373dbb] text-[#373dbb]" : "border-transparent text-[#65748b] hover:text-[#373dbb]"}`}>Overview</button>
                  </div>

                  {activeTab === "curriculum" ? groupedLessons.length ? (
                    <div className="pt-2">
                      {groupedLessons.map((group, groupIndex) => (
                        <section key={group.name} className="border-b border-[#dfe5ef] py-2">
                          <div className="flex items-center justify-between gap-3 py-2">
                            <h3 className="text-sm font-semibold text-[#172033]">{groupIndex + 1} · {group.name}</h3>
                            <span className="shrink-0 text-xs text-[#718096]">{group.items.length} {group.items.length === 1 ? "lesson" : "lessons"}</span>
                          </div>
                          <ol>
                            {group.items.map((lesson) => {
                              const isRead = readLessons.includes(lesson.slug);
                              return (
                                <li key={lesson.id}>
                                  <Link href={`/lessons/${category}/${lesson.slug}`} className={`flex min-h-11 items-center gap-3 rounded-md px-3 text-sm transition-colors hover:bg-[#eef0ff] hover:text-[#373dbb] ${isRead ? "text-[#53627a]" : "text-[#53627a]"}`}>
                                    {isRead ? <CircleCheck className="h-4 w-4 shrink-0 text-[#3f8068]" aria-label="Completed" /> : <Circle className="h-4 w-4 shrink-0 text-[#718096]" aria-hidden="true" />}
                                    <span className="min-w-0 flex-1 truncate">{lesson.title}</span><ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  </Link>
                                </li>
                              );
                            })}
                          </ol>
                        </section>
                      ))}
                    </div>
                  ) : (
                    <div className="py-6 text-sm text-[#65748b]">Course lessons will appear here when they are published.</div>
                  ) : (
                    <div role="tabpanel" className="space-y-4 py-5">
                      {course.description && <p className="text-sm leading-6 text-[#53627a]">{course.description}</p>}
                      <div className="grid gap-2 sm:grid-cols-2">
                        {groupedLessons.map((group) => (
                          <div key={group.name} className="rounded-md border border-[#dfe5ef] bg-white px-3 py-3">
                            <p className="text-sm font-semibold text-[#172033]">{group.name}</p>
                            <p className="mt-1 text-xs text-[#718096]">{group.items.length} {group.items.length === 1 ? "lesson" : "lessons"}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </section>

                <aside className="border-t border-[#dfe5ef] pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                  <h2 className="text-base font-semibold text-[#172033]">About this course</h2>
                  {course.description && <p className="mt-3 text-sm leading-6 text-[#65748b]">{course.description}</p>}
                  <dl className="mt-4 space-y-3 text-sm">
                    <div className="flex items-start justify-between gap-3"><dt className="text-[#65748b]">Subject</dt><dd className="text-right font-medium text-[#172033]">{category}</dd></div>
                    <div className="flex items-start justify-between gap-3"><dt className="text-[#65748b]">Lessons</dt><dd className="text-right font-medium text-[#172033]">{lessons.length}</dd></div>
                    <div className="flex items-start justify-between gap-3"><dt className="text-[#65748b]">Access</dt><dd className="text-right font-medium text-[#172033]">{course.access_label}</dd></div>
                  </dl>
                  <div className="mt-5 border-t border-[#dfe5ef] pt-4">
                    <h3 className="text-sm font-semibold text-[#172033]">Instructor</h3>
                    <div className="mt-3 flex items-center gap-3">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#e4f2ee] text-sm font-semibold text-[#087f76]" aria-hidden="true">SA</span>
                      <span><span className="block text-sm font-medium text-[#172033]">Sarmad Academy</span><span className="mt-0.5 block text-xs text-[#65748b]">Course instructor</span></span>
                    </div>
                  </div>
                  <div className="mt-5 border-t border-[#dfe5ef] pt-4 text-sm">
                    <p className="font-semibold text-[#172033]">Learning progress</p>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#e7eaf4]" role="progressbar" aria-label="Course completion" aria-valuemin={0} aria-valuemax={lessons.length} aria-valuenow={completedCount}>
                      <span className="block h-full rounded-full bg-[#373dbb] transition-[width]" style={{ width: `${lessons.length ? (completedCount / lessons.length) * 100 : 0}%` }} />
                    </div>
                    <p className="mt-2 text-xs text-[#65748b]">{lessons.length ? Math.round((completedCount / lessons.length) * 100) : 0}% complete</p>
                  </div>
                </aside>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
