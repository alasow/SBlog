import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  Compass,
  LibraryBig,
  Search,
} from "lucide-react";
import SarmadLogo from "@/components/SarmadLogo";
import { auth } from "@/lib/auth-helper";
import { getEnrolledCourses, type CourseAccessRow } from "@/lib/course-access";
import categories from "@/data/categories.json";
import { courseMeta } from "@/data/courseMeta";

const navigation = [
  { label: "Overview", href: "/dashboard/student", icon: Compass },
  { label: "My courses", href: "/my-courses", icon: BookOpen, active: true },
  { label: "Course catalog", href: "/courses", icon: LibraryBig },
  { label: "Lessons", href: "/lessons", icon: BookOpenCheck },
];

type CourseFilter = "all" | "enrolled" | "purchased" | "plan";

const filters: { id: CourseFilter; label: string }[] = [
  { id: "all", label: "All courses" },
  { id: "enrolled", label: "Enrolled" },
  { id: "purchased", label: "Purchased" },
  { id: "plan", label: "Plan access" },
];

export default async function MyCoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const session = await auth();
  if (!session) redirect("/login");
  if (session.user.role !== "student") {
    redirect(session.user.role === "admin" ? "/dashboard/admin" : "/dashboard/teacher");
  }
  if (!session.user.profileComplete) redirect("/complete-profile");

  const [allCourses, params] = await Promise.all([
    getEnrolledCourses(session),
    searchParams,
  ]);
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
  const initials = displayName
    .split(/[\s@]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
  const counts = {
    all: allCourses.length,
    enrolled: allCourses.filter((course) => course.enrolled).length,
    purchased: allCourses.filter((course) => course.purchased).length,
    plan: allCourses.filter((course) => course.plan_unlocked).length,
  };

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
              <span className="hidden sm:inline">My learning</span><span className="hidden sm:inline text-[#a8b2c2]">/</span><span className="truncate">My courses</span>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <Link href="/courses" className="inline-flex min-h-9 items-center gap-2 rounded-md bg-[#373dbb] px-3.5 text-xs font-semibold text-white transition hover:bg-[#2e34a4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb] focus-visible:ring-offset-2 sm:px-4 sm:text-sm">
                <Compass className="h-4 w-4" aria-hidden="true" /><span>Explore courses</span>
              </Link>
              <span className="hidden h-9 w-9 place-items-center rounded-full bg-[#eef0ff] text-xs font-semibold text-[#373dbb] sm:grid" aria-label={`Signed in as ${displayName}`}>{initials}</span>
            </div>
          </header>

          <nav aria-label="Student navigation" className="flex gap-1 overflow-x-auto border-b border-[#e7ebf2] bg-white px-4 py-2 lg:hidden">
            {navigation.map((item) => {
              const Icon = item.icon;
              return <Link key={item.href} href={item.href} aria-current={item.active ? "page" : undefined} className={`inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md px-3 text-xs font-medium ${item.active ? "bg-[#eef0ff] text-[#373dbb]" : "text-[#53627a] hover:bg-[#f6f7fb]"}`}><Icon className="h-4 w-4" aria-hidden="true" />{item.label}</Link>;
            })}
          </nav>

          <div className="px-5 py-7 sm:px-8 sm:py-8">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#373dbb]">Your learning library</p>
                <h1 className="mt-1 text-[26px] font-semibold leading-tight text-[#101a2e] sm:text-[30px]">My courses</h1>
                <p className="mt-1.5 text-sm text-[#65748b]">Your enrolled and unlocked courses, ready when you are.</p>
              </div>
              <p className="text-sm text-[#65748b]"><span className="font-semibold text-[#172033]">{allCourses.length}</span> {allCourses.length === 1 ? "course" : "courses"} in your library</p>
            </div>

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
                  <Link href="/courses" className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-md bg-[#373dbb] px-4 text-sm font-semibold text-white hover:bg-[#2e34a4]"><Compass className="h-4 w-4" aria-hidden="true" />Browse course catalog</Link>
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </main>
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
