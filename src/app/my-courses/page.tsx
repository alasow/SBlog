import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Compass,
  Search,
} from "lucide-react";
import StudentWorkspaceShell from "@/components/StudentWorkspaceShell";
import { auth } from "@/lib/auth-helper";
import { getCourseCatalog, type CourseAccessRow } from "@/lib/course-access";
import StudentCourseCatalogGrid from "@/components/StudentCourseCatalogGrid";
import categories from "@/data/categories.json";
import { courseMeta } from "@/data/courseMeta";

type CourseFilter = "all" | "enrolled" | "purchased" | "plan";
type CoursesView = "enrolled" | "catalog";

const filters: { id: CourseFilter; label: string }[] = [
  { id: "all", label: "All courses" },
  { id: "enrolled", label: "Enrolled" },
  { id: "purchased", label: "Purchased" },
  { id: "plan", label: "Plan access" },
];

export default async function MyCoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; view?: string }>;
}) {
  const session = await auth();
  if (!session) redirect("/login");
  if (session.user.role !== "student") {
    redirect(session.user.role === "admin" ? "/dashboard/admin" : "/dashboard/teacher");
  }
  if (!session.user.profileComplete) redirect("/complete-profile");

  const [catalogCourses, params] = await Promise.all([
    getCourseCatalog(session),
    searchParams,
  ]);
  const allCourses = catalogCourses.filter((course) => course.enrolled || course.purchased || course.plan_unlocked);
  const activeView: CoursesView = params.view === "catalog" ? "catalog" : "enrolled";
  const activeFilter: CourseFilter = filters.some((item) => item.id === params.filter)
    ? (params.filter as CourseFilter)
    : "all";
  const courses = allCourses.filter((course) => {
    if (activeFilter === "enrolled") return course.enrolled;
    if (activeFilter === "purchased") return course.purchased;
    if (activeFilter === "plan") return course.plan_unlocked;
    return true;
  });
  const displayName = session.user.fullname?.trim() || session.user.email;
  const counts = {
    all: allCourses.length,
    enrolled: allCourses.filter((course) => course.enrolled).length,
    purchased: allCourses.filter((course) => course.purchased).length,
    plan: allCourses.filter((course) => course.plan_unlocked).length,
  };

  return (
    <StudentWorkspaceShell displayName={displayName} active="My courses">
        <div className="min-w-0">
          <div className="px-5 py-7 sm:px-8 sm:py-8">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#373dbb]">Your learning library</p>
                <h1 className="mt-1 text-[26px] font-semibold leading-tight text-[#101a2e] sm:text-[30px]">My courses</h1>
                <p className="mt-1.5 text-sm text-[#65748b]">Your learning library and the courses available to you.</p>
              </div>
              <div className="flex items-center gap-4">
                <p className="text-sm text-[#65748b]"><span className="font-semibold text-[#172033]">{activeView === "catalog" ? catalogCourses.length : allCourses.length}</span> {activeView === "catalog" ? "courses in catalog" : "courses in your library"}</p>
                <Link href="/dashboard/student/assignments" className="inline-flex min-h-9 items-center gap-2 rounded-md border border-[#cfd6ea] bg-white px-3 text-xs font-semibold text-[#373dbb] transition hover:border-[#aab2ef] hover:bg-[#f5f6ff]"><ClipboardList className="h-4 w-4" aria-hidden="true" />Coursework</Link>
              </div>
            </div>

            <nav aria-label="Course views" className="mb-5 flex border-b border-[#e1e7f0]">
              <Link href="/my-courses" aria-current={activeView === "enrolled" ? "page" : undefined} className={`-mb-px inline-flex min-h-10 items-center border-b-2 px-4 text-sm font-semibold transition ${activeView === "enrolled" ? "border-[#373dbb] text-[#373dbb]" : "border-transparent text-[#65748b] hover:text-[#373dbb]"}`}>Enrolled Courses <span className={`ml-2 rounded-full px-2 py-0.5 text-[10px] ${activeView === "enrolled" ? "bg-[#eef0ff] text-[#373dbb]" : "bg-[#f0f3f8] text-[#65748b]"}`}>{allCourses.length}</span></Link>
              <Link href="/my-courses?view=catalog" aria-current={activeView === "catalog" ? "page" : undefined} className={`-mb-px inline-flex min-h-10 items-center border-b-2 px-4 text-sm font-semibold transition ${activeView === "catalog" ? "border-[#373dbb] text-[#373dbb]" : "border-transparent text-[#65748b] hover:text-[#373dbb]"}`}>Course Catalog <span className={`ml-2 rounded-full px-2 py-0.5 text-[10px] ${activeView === "catalog" ? "bg-[#eef0ff] text-[#373dbb]" : "bg-[#f0f3f8] text-[#65748b]"}`}>{catalogCourses.length}</span></Link>
            </nav>

            {activeView === "catalog" ? <StudentCourseCatalogGrid courses={catalogCourses} viewerRole="student" /> :
            <section aria-label="Course access filters">
              <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
                {filters.map((filter) => (
                  <Link key={filter.id} href={filter.id === "all" ? "/my-courses" : `/my-courses?filter=${filter.id}`} aria-current={activeFilter === filter.id ? "page" : undefined} className={`inline-flex min-h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-xs font-medium transition-colors ${activeFilter === filter.id ? "border-[#373dbb] bg-[#373dbb] text-white" : "border-[#dce2ed] bg-white text-[#53627a] hover:border-[#aab2ef] hover:text-[#373dbb]"}`}>
                    {filter.label}<span className={activeFilter === filter.id ? "text-white/75" : "text-[#8794aa]"}>{counts[filter.id]}</span>
                  </Link>
                ))}
              </div>

              {courses.length ? (
                <div className="grid max-w-[800px] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {courses.map((course) => <CourseCard key={course.id} course={course} />)}
                </div>
              ) : allCourses.length ? (
                <div className="rounded-lg border border-dashed border-[#d7deea] bg-white px-6 py-12 text-center">
                  <Search className="mx-auto h-7 w-7 text-[#8794aa]" aria-hidden="true" />
                  <h2 className="mt-3 text-sm font-semibold text-[#172033]">No courses in this filter</h2>
                  <p className="mt-1 text-xs text-[#718096]">Choose another access type to see your courses.</p>
                  <Link href="/my-courses" className="mt-4 inline-flex min-h-9 items-center rounded-md border border-[#cfd6ea] px-3.5 text-xs font-semibold text-[#373dbb] hover:bg-[#f5f6ff]">Show all courses</Link>
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-[#d7deea] bg-white px-6 py-14 text-center">
                  <span className="mx-auto grid h-12 w-12 place-items-center rounded-lg bg-[#eef0ff] text-[#373dbb]"><BookOpen className="h-6 w-6" aria-hidden="true" /></span>
                  <h2 className="mt-4 text-base font-semibold text-[#172033]">Your course library is ready</h2>
                  <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-[#65748b]">Enroll in a course, purchase access, or choose a plan. Your available courses will appear here automatically.</p>
                  <Link href="/my-courses?view=catalog" className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-md bg-[#373dbb] px-4 text-sm font-semibold text-white hover:bg-[#2e34a4]"><Compass className="h-4 w-4" aria-hidden="true" />Browse course catalog</Link>
                </div>
              )}
            </section>}
          </div>
        </div>
    </StudentWorkspaceShell>
  );
}

function CourseCard({ course }: { course: CourseAccessRow }) {
  const artwork = resolveCourseImage(course);
  const access = course.enrolled ? "Enrolled" : course.purchased ? "Purchased" : "Plan access";

  return (
    <article className="group flex h-[340px] flex-col overflow-hidden rounded-lg border border-[#dfe5ef] bg-white transition-colors hover:border-[#b9c1ec]">
      <Link href={`/courses/${course.slug}`} aria-label={`View ${course.title} details`} className="relative block h-[115px] shrink-0 overflow-hidden bg-[#eef0ff]">
        <Image src={artwork} alt={`${course.title} course artwork`} fill sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw" className="object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#315f52] shadow-sm"><CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />{access}</span>
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#697793]">{course.is_paid ? "Premium course" : "Free course"}</p>
        <h2 className="mt-1.5 line-clamp-2 min-h-10 text-[15px] font-semibold leading-5 text-[#172033]">{course.title}</h2>
        <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-[#65748b]">{course.description || "Explore the course lessons and continue learning at your own pace."}</p>
        <div className="mt-auto flex items-center gap-2 pt-4">
          <Link href={`/lessons/${course.slug}`} className="inline-flex min-h-9 flex-1 items-center justify-center gap-2 rounded-md bg-[#373dbb] px-3 text-xs font-semibold text-white hover:bg-[#2e34a4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb] focus-visible:ring-offset-2"><BookOpen className="h-4 w-4" aria-hidden="true" />Continue learning</Link>
          <Link href={`/courses/${course.slug}`} aria-label={`Course details for ${course.title}`} title="Course details" className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-[#dce2ed] text-[#53627a] hover:border-[#aab2ef] hover:text-[#373dbb]"><ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </div>
      </div>
    </article>
  );
}

function resolveCourseImage(course: CourseAccessRow) {
  const normalize = (value = "") => value.toLowerCase().replace(/[_\s]+/g, "-").replace(/[^a-z0-9-]/g, "");
  const slug = normalize(course.slug);
  const title = normalize(course.title);
  const category = categories.find((item) => {
    const keys = [item.id, item.slug, item.name].map((value) => normalize(String(value)));
    return keys.includes(slug) || keys.includes(title) || title.includes(normalize(item.name));
  });
  const categoryArtwork = category ? courseMeta[category.id]?.logo : undefined;
  if (categoryArtwork) return categoryArtwork;
  if (/python|program/.test(`${course.title} ${course.description ?? ""}`.toLowerCase())) return "/CourseSideBarlogos/PythonCourse.jpg";
  if (/math|algebra|equation|function/.test(`${course.title} ${course.description ?? ""}`.toLowerCase())) return "/CourseSideBarlogos/math.svg";
  return "/images/course-default.jpg";
}
