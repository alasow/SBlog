import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  ChevronDown,
  Clock3,
  GraduationCap,
} from "lucide-react";
import CourseDetailActions from "@/components/CourseDetailActions";
import StudentCourseOverviewWorkspace from "@/components/StudentCourseOverviewWorkspace";
import MarketingLayout from "@/components/MarketingLayout";
import { auth } from "@/lib/auth-helper";
import { getCourseCatalog } from "@/lib/course-access";
import categories from "@/data/categories.json";
import lessons from "@/data/lessons.json";
import { courseMeta } from "@/data/courseMeta";
import { lessonMdxMap } from "@/lib/lessonMdxMap";

function normalizeCourseKey(value = "") {
  return value.toLowerCase().replace(/[_\s]+/g, "-").replace(/[^a-z0-9-]/g, "");
}

function getCourseCategory(course: { slug: string; title: string }) {
  const slugKey = normalizeCourseKey(course.slug);
  const titleKey = normalizeCourseKey(course.title);
  return categories.find((item) => {
    const keys = [item.id, item.slug, item.name].map((value) => normalizeCourseKey(String(value)));
    return keys.includes(slugKey) || keys.includes(titleKey) || titleKey.includes(normalizeCourseKey(item.name));
  });
}

function getCourseImage(course: { id: number; slug: string; title: string; description: string | null }) {
  const category = getCourseCategory(course);
  const logo = category ? courseMeta[category.id]?.logo : undefined;
  if (logo) return logo;

  const subject = `${course.slug} ${course.title} ${course.description ?? ""}`.toLowerCase();
  if (/python|program/.test(subject)) return "/CourseSideBarlogos/PythonCourse.jpg";
  if (/math|algebra|equation|function/.test(subject)) return "/CourseSideBarlogos/math.svg";
  return "/images/course-default.jpg";
}

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await auth();
  const catalog = await getCourseCatalog(session);
  const course = catalog.find((item) => item.slug === slug);
  if (!course) notFound();

  const matchingCategory = getCourseCategory(course);
  const categoryId = matchingCategory?.id ?? "";
  const categoryName = matchingCategory?.name.replaceAll("_", " ") ?? "Course";
  const courseLessons = lessons
    .filter((lesson) => lesson.category_id === categoryId)
    .slice()
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
  const image = getCourseImage(course);
  const canStart = course.enrolled || course.purchased || course.plan_unlocked;
  const firstPublicLesson = !course.is_paid && courseLessons.find((lesson) => lessonMdxMap[`${categoryId}/${lesson.slug}`]);

  if (session?.user?.role === "student") {
    if (!session.user.profileComplete) redirect("/complete-profile");
    return (
      <StudentCourseOverviewWorkspace
        course={course}
        displayName={session.user.fullname?.trim() || session.user.email}
        image={image}
        category={categoryName}
        categoryId={categoryId}
        lessons={courseLessons}
        canStart={canStart}
        userId={session.user.id}
      />
    );
  }

  const groupedLessons = courseLessons.reduce<{ name: string; items: typeof courseLessons }[]>(
    (groups, lesson) => {
      const name = lesson.group || "Lessons";
      const group = groups.find((item) => item.name === name);
      if (group) group.items.push(lesson);
      else groups.push({ name, items: [lesson] });
      return groups;
    },
    [],
  );

  return (
    <MarketingLayout fullWidthContent>
      <main className="relative -top-8 min-h-screen bg-[#f8faff] text-[#0f172a]">
        <section className="border-b border-[#e5eaf2] bg-white">
          <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-5 sm:px-8 sm:py-7 lg:grid-cols-[1.05fr_0.95fr] lg:gap-9 lg:px-10 lg:py-8">
            <div className="max-w-xl">
              <Link href="/courses" className="inline-flex min-h-8 translate-y-2 items-center gap-1.5 text-xs font-medium text-[#607b9f] transition hover:text-[#373dbb]">
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />Course catalog
              </Link>
              <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em]">
                <span className="rounded-full bg-[#eef0ff] px-2.5 py-1 text-[#373dbb]">{categoryName}</span>
                <span className="rounded-full bg-[#f1f4f8] px-2.5 py-1 text-[#607080]">{course.is_paid ? "Premium" : "Free"}</span>
              </div>
              <h1 className="mt-3 text-[32px] font-semibold leading-[1.12] text-[#0f172a] sm:text-[38px]">{course.title}</h1>
              {course.description && <p className="mt-3 max-w-[470px] text-[15px] leading-6 text-[#58677d]">{course.description}</p>}
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#607086]">
                <span className="inline-flex items-center gap-2"><BookOpenCheck className="h-4 w-4 text-[#607b9f]" aria-hidden="true" />{courseLessons.length} {courseLessons.length === 1 ? "lesson" : "lessons"}</span>
                <span className="inline-flex items-center gap-2"><GraduationCap className="h-4 w-4 text-[#607b9f]" aria-hidden="true" />Self-paced learning</span>
                <span className="inline-flex items-center gap-2"><Clock3 className="h-4 w-4 text-[#607b9f]" aria-hidden="true" />Learn at your pace</span>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <span className="text-lg font-semibold text-[#172033]">{course.is_paid ? `$${(course.price / 100).toFixed(2)}` : "Free"}</span>
                <span className="h-5 w-px bg-[#dce3ee]" aria-hidden="true" />
                <div className="w-full max-w-[220px]">
                  {!session && firstPublicLesson ? (
                    <Link href={`/open-courses/${course.slug}/${encodeURIComponent(firstPublicLesson.slug)}`} className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#373dbb] px-4 text-sm font-semibold text-white hover:bg-[#2e34a4]">Start reading <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
                  ) : <CourseDetailActions
                    courseId={course.id}
                    title={course.title}
                    price={course.price}
                    isPaid={course.is_paid}
                    canEnroll={course.can_enroll || canStart}
                    signedIn={Boolean(session)}
                  />}
                </div>
              </div>
            </div>

          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
          <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(270px,0.65fr)] lg:gap-8">
            <div className="min-w-0">
              <div className="mb-4">
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#373dbb]">Course outline</p>
                <h2 className="mt-1 text-xl font-semibold text-[#0f172a]">What you will study</h2>
              </div>
              {groupedLessons.length ? (
                <div className="divide-y divide-[#e3e9f1] rounded-md border border-[#dfe5ef] bg-white">
                  {groupedLessons.map((group, index) => (
                    <details key={group.name} open={index === 0} className="group border-b border-[#e3e9f1] last:border-b-0">
                      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 transition hover:bg-[#fafbff] [&::-webkit-details-marker]:hidden sm:px-5">
                        <span className="flex min-w-0 items-center gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-[#eef0ff] text-xs font-semibold text-[#373dbb]">{index + 1}</span><span className="truncate text-sm font-semibold text-[#172033]">{group.name}</span></span>
                        <span className="flex shrink-0 items-center gap-3"><span className="text-xs text-[#718096]">{group.items.length} {group.items.length === 1 ? "lesson" : "lessons"}</span><ChevronDown className="h-4 w-4 text-[#718096] transition-transform group-open:rotate-180" aria-hidden="true" /></span>
                      </summary>
                      <ol className="space-y-0.5 px-3 pb-3 sm:px-5">
                        {group.items.map((lesson) => (
                          <li key={lesson.id}>
                            <Link href={!session && !course.is_paid && lessonMdxMap[`${categoryId}/${lesson.slug}`] ? `/open-courses/${course.slug}/${encodeURIComponent(lesson.slug)}` : `/lessons/${categoryId}/${lesson.slug}`} className="flex min-h-10 items-center gap-3 rounded px-2.5 text-sm text-[#53627a] transition hover:bg-[#f5f6ff] hover:text-[#373dbb]">
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#607b9f]" aria-hidden="true" />
                              <span className="min-w-0 flex-1 truncate">{lesson.title}</span>
                              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#9aa7b8]" aria-hidden="true" />
                            </Link>
                          </li>
                        ))}
                      </ol>
                    </details>
                  ))}
                </div>
              ) : (
                <div className="rounded-md border border-dashed border-[#d7deea] bg-white px-5 py-8 text-sm text-[#65748b]">
                  Lessons for this course will appear here as they are published.
                </div>
              )}
            </div>

            <aside className="mx-auto flex w-full max-w-[470px] flex-col gap-2 lg:sticky lg:top-6">
              <div className="relative h-[114px] w-full overflow-hidden rounded-lg border border-[#dce4f1] bg-[#eef2ff] sm:h-[139px] lg:-translate-y-[15rem]">
                <Image src={image} alt={`${course.title} course artwork`} fill priority sizes="(max-width: 1024px) 100vw, 470px" className="object-cover" />
              </div>
              <section className="rounded-lg border border-[#dfe5ef] bg-white p-4 sm:p-5 lg:-mt-[15rem]">
                <h2 className="text-base font-semibold text-[#172033]">About this course</h2>
                <p className="mt-2 text-sm leading-6 text-[#65748b]">{course.description || "Explore the lessons and learn at your own pace."}</p>
                <dl className="mt-4 space-y-2.5 border-t border-[#e7ebf2] pt-4 text-sm">
                  <div className="flex items-center justify-between gap-3"><dt className="text-[#65748b]">Subject</dt><dd className="text-right font-medium text-[#172033]">{categoryName}</dd></div>
                  <div className="flex items-center justify-between gap-3"><dt className="text-[#65748b]">Lessons</dt><dd className="text-right font-medium text-[#172033]">{courseLessons.length}</dd></div>
                  <div className="flex items-center justify-between gap-3"><dt className="text-[#65748b]">Access</dt><dd className="text-right font-medium text-[#172033]">{course.is_paid ? "Premium" : "Free"}</dd></div>
                </dl>
                <div className="mt-4 flex items-center gap-3 border-t border-[#e7ebf2] pt-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#e4f2ee] text-xs font-semibold text-[#087f76]" aria-hidden="true">SA</span>
                  <span><span className="block text-sm font-medium text-[#172033]">Sarmad Academy</span><span className="mt-0.5 block text-xs text-[#65748b]">Course instructor</span></span>
                </div>
                {canStart && <div className="mt-4 flex items-start gap-2.5 border-t border-[#e7ebf2] pt-4 text-xs leading-5 text-[#315f52]"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /><p>You have access to this course.</p></div>}
              </section>
            </aside>
          </div>

        </section>
      </main>
    </MarketingLayout>
  );
}
