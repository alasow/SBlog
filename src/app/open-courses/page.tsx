import Link from "next/link";
import { ArrowRight, BookOpen, Globe } from "lucide-react";
import MarketingLayout from "@/components/MarketingLayout";
import { getOpenCourses } from "@/lib/server/open-courses";

export const dynamic = "force-dynamic";

export default async function OpenCoursesPage() {
  const courses = await getOpenCourses();
  return <MarketingLayout fullWidthContent>
    <div className="mx-auto min-h-[65vh] max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
      <div className="border-b border-[#dfe5ef] pb-6">
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#373dbb]"><Globe className="h-4 w-4" aria-hidden="true" /> Open learning</p>
        <h1 className="mt-2 text-3xl font-semibold text-[#0f172a]">Free courses</h1>
        <p className="mt-2 text-sm text-[#65748b]">Read published lessons at your own pace. No account is needed.</p>
      </div>
      {courses.length ? <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => <article key={course.id} className="flex flex-col rounded-lg border border-[#dfe5ef] bg-white p-5 shadow-sm">
          <span className="grid h-10 w-10 place-items-center rounded-md bg-[#eef0ff] text-[#373dbb]"><BookOpen className="h-5 w-5" aria-hidden="true" /></span>
          <h2 className="mt-4 text-lg font-semibold">{course.title}</h2>
          <p className="mt-2 flex-1 text-sm leading-6 text-[#65748b]">{course.description || "Explore this course at your own pace."}</p>
          <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#e7ebf2] pt-3 text-xs text-[#65748b]"><span>{course.lessons.length} lessons</span><span className="rounded-full bg-emerald-50 px-2 py-1 text-emerald-800">Free</span></div>
          <Link href={`/courses/${course.slug}`} className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#373dbb] hover:underline">Course overview <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          {course.lessons[0] && <Link href={`/open-courses/${course.slug}/${encodeURIComponent(course.lessons[0].slug)}`} className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-[#373dbb] hover:underline">Start reading <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>}
        </article>)}
      </div> : <p className="mt-6 rounded-lg border border-dashed border-[#d7deea] bg-white p-6 text-sm text-[#65748b]">No free courses are available yet.</p>}
    </div>
  </MarketingLayout>;
}
