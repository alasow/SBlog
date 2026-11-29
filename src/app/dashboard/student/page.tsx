import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  BookOpenCheck,
  Compass,
  GraduationCap,
  LibraryBig,
} from "lucide-react";
import { auth } from "@/lib/auth-helper";
import { getCourseCatalog } from "@/lib/course-access";
import lessons from "@/data/lessons.json";
import SarmadLogo from "@/components/SarmadLogo";
import WorkspaceLogoutButton from "@/components/WorkspaceLogoutButton";

const navigation = [
  { label: "Overview", href: "/dashboard/student", icon: Compass, active: true },
  { label: "My courses", href: "/my-courses", icon: BookOpen },
  { label: "Course catalog", href: "/courses", icon: LibraryBig },
  { label: "Lessons", href: "/lessons", icon: BookOpenCheck },
];

export default async function StudentDashboardPage() {
  const session = await auth();
  if (!session) redirect("/login");
  if (session.user.role !== "student") {
    redirect(session.user.role === "admin" ? "/dashboard/admin" : "/dashboard/teacher");
  }
  if (!session.user.profileComplete) redirect("/complete-profile");

  const catalog = await getCourseCatalog(session);
  const myCourses = catalog.filter((course) => course.enrolled || course.purchased || course.plan_unlocked);
  const displayName = session.user.fullname?.trim() || session.user.email;
  const givenName = displayName.split(/[\s@]/)[0] || "Learner";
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
              <span className="min-w-0"><span className="block truncate text-sm font-semibold text-[#162033]">{displayName}</span><span className="block text-xs text-[#718096]">Student</span><WorkspaceLogoutButton compact /></span>
            </div>
          </div>
        </aside>

        <div className="min-w-0">
          <header className="flex min-h-[68px] items-center justify-between gap-4 border-b border-[#e1e7f0] bg-white px-5 sm:px-8">
            <div className="flex min-w-0 items-center gap-2 text-sm text-[#65748b]">
              <span className="lg:hidden"><SarmadLogo variant="light" small /></span>
              <span className="hidden sm:inline">My learning</span><span className="hidden sm:inline text-[#a8b2c2]">/</span><span className="truncate">Overview</span>
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <Link href="/courses" className="inline-flex min-h-9 items-center gap-2 rounded-md bg-[#373dbb] px-3.5 text-xs font-semibold text-white transition hover:bg-[#2e34a4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb] focus-visible:ring-offset-2 sm:px-4 sm:text-sm">
                <Compass className="h-4 w-4" aria-hidden="true" /><span>Explore courses</span>
              </Link>
              <WorkspaceLogoutButton />
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#eef0ff] text-xs font-semibold text-[#373dbb]" aria-label={`Signed in as ${displayName}`}>{initials}</span>
            </div>
          </header>

          <div className="px-5 py-7 sm:px-8 sm:py-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#373dbb]">Your learning at a glance</p>
                <h1 className="mt-1 text-[26px] font-semibold leading-tight text-[#101a2e] sm:text-[30px]">Welcome back, {givenName}</h1>
                <p className="mt-1.5 text-sm text-[#65748b]">Pick up a course or explore something new.</p>
              </div>
            </div>

            <section aria-label="Learning overview" className="mb-5 grid gap-3 sm:grid-cols-3">
              <OverviewStat icon={BookOpen} label="My courses" value={myCourses.length} detail="Enrolled or unlocked" />
              <OverviewStat icon={BookOpenCheck} label="Lessons available" value={lessons.length} detail="In the lesson library" />
              <OverviewStat icon={GraduationCap} label="Courses in catalog" value={catalog.length} detail="Available to explore" />
            </section>

            <div className="grid gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(280px,0.9fr)]">
              <section aria-labelledby="continue-title" className="overflow-hidden rounded-lg border border-[#dfe5ef] bg-white">
                <div className="flex min-h-14 items-center justify-between gap-3 border-b border-[#e7ebf2] px-5">
                  <h2 id="continue-title" className="text-sm font-semibold text-[#172033]">Continue learning</h2>
                  <Link href="/my-courses" className="inline-flex items-center gap-1 text-xs font-medium text-[#373dbb] hover:underline">View my courses <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
                </div>
                {myCourses.length ? (
                  <div className="divide-y divide-[#edf0f5]">
                    {myCourses.slice(0, 4).map((course) => (
                      <div key={course.id} className="flex flex-wrap items-center gap-3 px-5 py-4 sm:flex-nowrap">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-[#eef0ff] text-[#373dbb]"><BookOpen className="h-5 w-5" aria-hidden="true" /></span>
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-sm font-semibold text-[#172033]">{course.title}</h3>
                          <p className="mt-1 line-clamp-1 text-xs text-[#6b7890]">{course.description || course.access_label}</p>
                        </div>
                        <Link href={`/courses/${course.slug}`} className="inline-flex min-h-9 shrink-0 items-center rounded-md border border-[#cfd6ea] px-3 text-xs font-medium text-[#373dbb] hover:bg-[#f5f6ff]">Continue</Link>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="px-5 py-8 text-center">
                    <BookOpen className="mx-auto h-7 w-7 text-[#8390a5]" aria-hidden="true" />
                    <h3 className="mt-3 text-sm font-semibold text-[#172033]">No courses in your workspace yet</h3>
                    <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-[#6b7890]">Browse the course catalog and enroll in a course to see it here.</p>
                    <Link href="/courses" className="mt-4 inline-flex min-h-9 items-center rounded-md bg-[#373dbb] px-3.5 text-xs font-semibold text-white hover:bg-[#2e34a4]">Browse courses</Link>
                  </div>
                )}
              </section>

              <section aria-labelledby="resources-title" className="overflow-hidden rounded-lg border border-[#dfe5ef] bg-white">
                <div className="flex min-h-14 items-center justify-between gap-3 border-b border-[#e7ebf2] px-5">
                  <h2 id="resources-title" className="text-sm font-semibold text-[#172033]">Explore learning</h2>
                  <Link href="/lessons" className="text-xs font-medium text-[#373dbb] hover:underline">Open lessons</Link>
                </div>
                <div className="grid gap-1 p-3">
                  <ResourceLink href="/lessons" icon={BookOpenCheck} title="Lesson library" detail={`${lessons.length} published lessons`} />
                  <ResourceLink href="/courses" icon={LibraryBig} title="Course catalog" detail={`${catalog.length} courses to explore`} />
                  <ResourceLink href="/courses" icon={Compass} title="Find a new course" detail="Browse by subject and access" />
                </div>
              </section>
            </div>

            <p className="mt-5 text-xs text-[#7a879b]">Progress, assignments, and activity will appear here when they are available for your courses.</p>
          </div>
        </div>
      </div>
    </main>
  );
}

function OverviewStat({ icon: Icon, label, value, detail }: { icon: typeof BookOpen; label: string; value: number; detail: string }) {
  return (
    <article className="rounded-lg border border-[#dfe5ef] bg-white px-4 py-4">
      <div className="flex items-center justify-between gap-2 text-xs text-[#65748b]"><span>{label}</span><Icon className="h-[18px] w-[18px] text-[#71819b]" aria-hidden="true" /></div>
      <p className="mt-2 text-[26px] font-semibold leading-none text-[#111c32]">{value}</p>
      <p className="mt-2 text-xs text-[#718096]">{detail}</p>
    </article>
  );
}

function ResourceLink({ href, icon: Icon, title, detail }: { href: string; icon: typeof BookOpen; title: string; detail: string }) {
  return (
    <Link href={href} className="flex min-h-[60px] items-center gap-3 rounded-md px-2.5 py-2 transition-colors hover:bg-[#f7f8fc]">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-[#eef0ff] text-[#373dbb]"><Icon className="h-[18px] w-[18px]" aria-hidden="true" /></span>
      <span className="min-w-0"><span className="block text-xs font-semibold text-[#172033]">{title}</span><span className="mt-0.5 block text-[11px] text-[#718096]">{detail}</span></span>
      <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-[#8794aa]" aria-hidden="true" />
    </Link>
  );
}
