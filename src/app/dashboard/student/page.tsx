import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  BookOpenCheck,
  ClipboardList,
  Compass,
  GraduationCap,
  LibraryBig,
  Quote,
} from "lucide-react";
import { auth } from "@/lib/auth-helper";
import { getCourseCatalog } from "@/lib/course-access";
import lessons from "@/data/lessons.json";
import LearnerProgressSummary from "@/components/LearnerProgressSummary";
import StudentWorkspaceShell from "@/components/StudentWorkspaceShell";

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
  return (
    <StudentWorkspaceShell displayName={displayName} active="Overview">
          <div className="px-5 py-7 sm:px-8 sm:py-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#373dbb]">Your learning at a glance</p>
                <h1 className="mt-1 text-[26px] font-semibold leading-tight text-[#101a2e] sm:text-[30px]">Welcome back, {givenName}</h1>
                <p className="mt-1.5 text-sm text-[#65748b]">Pick up a course or explore something new.</p>
                <blockquote className="mt-4 flex max-w-2xl items-start gap-2.5 rounded-md border-l-[3px] border-[#f2b84b] bg-[#f7f8ff] px-3.5 py-2.5 text-sm text-[#52617a]">
                  <Quote className="mt-0.5 h-4 w-4 shrink-0 text-[#373dbb]" aria-hidden="true" />
                  <span className="italic">Every lesson completed brings a new possibility within reach.</span>
                </blockquote>
              </div>
            </div>

            <section aria-label="Learning overview" className="mb-5 grid gap-3 sm:grid-cols-3">
              <OverviewStat icon={BookOpen} label="My courses" value={myCourses.length} detail="Enrolled or unlocked" />
              <OverviewStat icon={BookOpenCheck} label="Lessons available" value={lessons.length} detail="In the lesson library" />
              <OverviewStat icon={GraduationCap} label="Courses in catalog" value={catalog.length} detail="Available to explore" />
            </section>

            <div className="grid gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(280px,0.9fr)]">
              <section aria-labelledby="continue-title" className="overflow-hidden rounded-lg border border-[#d8def4] border-t-2 border-t-[#737ce0] bg-white shadow-sm shadow-[#373dbb]/[0.04]">
                <div className="flex min-h-14 items-center justify-between gap-3 border-b border-[#e2e6f5] bg-[#f5f6ff] px-5">
                  <h2 id="continue-title" className="text-sm font-semibold text-[#172033]">Continue learning</h2>
                  <Link href="/my-courses" className="inline-flex items-center gap-1 text-xs font-medium text-[#373dbb] hover:underline">View my courses <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
                </div>
                {myCourses.length ? (
                  <div className="divide-y divide-[#edf0f5]">
                    {myCourses.slice(0, 4).map((course) => (
                      <div key={course.id} className="flex flex-wrap items-center gap-3 px-5 py-4 transition-colors hover:bg-[#fafaff] sm:flex-nowrap">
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
                    <Link href="/my-courses?view=catalog" className="mt-4 inline-flex min-h-9 items-center rounded-md bg-[#373dbb] px-3.5 text-xs font-semibold text-white hover:bg-[#2e34a4]">Browse courses</Link>
                  </div>
                )}
              </section>

              <section aria-labelledby="resources-title" className="overflow-hidden rounded-lg border border-[#d5e8e3] border-t-2 border-t-[#48a58d] bg-white shadow-sm shadow-[#21836c]/[0.04]">
                <div className="flex min-h-14 items-center justify-between gap-3 border-b border-[#dcece7] bg-[#f1f8f6] px-5">
                  <h2 id="resources-title" className="text-sm font-semibold text-[#172033]">Explore learning</h2>
                  <Link href="/lessons" className="text-xs font-medium text-[#373dbb] hover:underline">Open lessons</Link>
                </div>
                <div className="grid gap-1 p-3">
                  <ResourceLink href="/lessons" icon={BookOpenCheck} title="Lesson library" detail={`${lessons.length} published lessons`} />
                  <ResourceLink href="/dashboard/student/assignments" icon={ClipboardList} title="Assignments" detail="Review tasks and feedback" />
                  <ResourceLink href="/my-courses?view=catalog" icon={LibraryBig} title="Course catalog" detail={`${catalog.length} courses to explore`} />
                  <ResourceLink href="/my-courses?view=catalog" icon={Compass} title="Find a new course" detail="Browse by subject and access" />
                </div>
              </section>
            </div>

            <LearnerProgressSummary userId={session.user.id} />
          </div>
    </StudentWorkspaceShell>
  );
}

function OverviewStat({ icon: Icon, label, value, detail }: { icon: typeof BookOpen; label: string; value: number; detail: string }) {
  return (
    <article className="rounded-lg border border-[#efdfc8] bg-[#fffaf3] px-4 py-4 transition-colors hover:border-[#e4c99e] hover:shadow-sm">
      <div className="flex items-center justify-between gap-2 text-xs text-[#65748b]"><span>{label}</span><span className="grid h-8 w-8 place-items-center rounded-md bg-[#fff0d6] text-[#a86d14]"><Icon className="h-[18px] w-[18px]" aria-hidden="true" /></span></div>
      <p className="mt-2 text-[26px] font-semibold leading-none text-[#80530f]">{value}</p>
      <p className="mt-2 text-xs text-[#718096]">{detail}</p>
    </article>
  );
}

function ResourceLink({ href, icon: Icon, title, detail }: { href: string; icon: typeof BookOpen; title: string; detail: string }) {
  return (
    <Link href={href} className="flex min-h-[60px] items-center gap-3 rounded-md px-2.5 py-2 transition-colors hover:bg-[#f2f8f6]">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-[#e5f2ee] text-[#21836c]"><Icon className="h-[18px] w-[18px]" aria-hidden="true" /></span>
      <span className="min-w-0"><span className="block text-xs font-semibold text-[#172033]">{title}</span><span className="mt-0.5 block text-[11px] text-[#718096]">{detail}</span></span>
      <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-[#8794aa]" aria-hidden="true" />
    </Link>
  );
}
