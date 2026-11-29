import MarketingLayout from "@/components/MarketingLayout";
import { auth } from "@/lib/auth-helper";
import { getCourseCatalog } from "@/lib/course-access";
import CourseCatalogWorkspace from "@/components/CourseCatalogWorkspace";
import StudentCourseCatalogGrid from "@/components/StudentCourseCatalogGrid";
import { redirect } from "next/navigation";
import { ArrowRight, BookOpenCheck } from "lucide-react";
import Link from "next/link";

export default async function CoursesPage() {
  const session = await auth();
  const courses = await getCourseCatalog(session);

  const role = session?.user?.role;
  if (session && (role === "student" || role === "teacher" || role === "admin")) {
    if (role === "student" && !session.user.profileComplete) redirect("/complete-profile");
    return <CourseCatalogWorkspace courses={courses} displayName={session.user.fullname?.trim() || session.user.email} role={role} />;
  }

  return (
    <MarketingLayout fullWidthContent>
      <main className="min-h-[calc(100vh-62px)] bg-[#f8faff] text-[#0f172a]">
        <section className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
          <div className="flex flex-col justify-between gap-5 border-b border-[#e1e7f0] pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#373dbb]">
                <span className="h-0.5 w-5 bg-[#f59e0b]" aria-hidden="true" />
                Learn with purpose
              </p>
              <h1 className="mt-2 text-[28px] font-semibold leading-tight text-[#0f172a] sm:text-[32px]">Explore courses</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#65748b]">Browse practical courses, compare topics, and choose where you want to begin.</p>
            </div>
            <Link href="/about" className="inline-flex min-h-9 shrink-0 items-center gap-2 text-sm font-semibold text-[#373dbb] hover:text-[#2e34a4]">
              About Sarmad <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-6 rounded-lg border border-[#dfe5ef] bg-white p-4 sm:p-5">
            <div className="mb-4 flex items-center gap-2 text-xs text-[#65748b]">
              <BookOpenCheck className="h-4 w-4 text-[#607b9f]" aria-hidden="true" />
              <span>Course library</span>
            </div>
            <StudentCourseCatalogGrid courses={courses} viewerRole="public" />
          </div>
        </section>
      </main>
    </MarketingLayout>
  );
}
