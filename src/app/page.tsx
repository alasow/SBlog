"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Search,
} from "lucide-react";
import MarketingLayout from "@/components/MarketingLayout";
import TestimonialCarousel from "@/components/TestimonialCarousel";

const subjects = ["Mathematics", "Programming", "Cloud computing", "Databases"];

const learningPaths = [
  {
    eyebrow: "MATHEMATICS",
    title: "Build strong foundations",
    description: "Work through math concepts with clear explanations and guided practice.",
    meta: "Guided lessons",
    action: "Explore lessons",
    href: "/courses",
    image: "/CourseSideBarlogos/math.svg",
    imageAlt: "Mathematics course illustration",
    imageBackground: "bg-[#e8ebff]",
  },
  {
    eyebrow: "PROGRAMMING",
    title: "Learn by coding",
    description: "Build programming knowledge step by step with Python lessons.",
    meta: "Python · Beginner",
    action: "View courses",
    href: "/courses",
    image: "/CourseSideBarlogos/PythonCourse.jpg",
    imageAlt: "Python programming course cover",
    imageBackground: "bg-[#071827]",
  },
  {
    eyebrow: "CLOUD COMPUTING",
    title: "Cloud computing basics",
    description: "Build a foundation in cloud concepts and modern technology.",
    meta: "Technology",
    action: "View course",
    href: "/courses",
    image: "/images/course-default.jpg",
    imageAlt: "Digital technology course illustration",
    imageBackground: "bg-[#071827]",
  },
  {
    eyebrow: "DATABASES",
    title: "MySQL database basics",
    description: "Learn how relational databases organize and manage information.",
    meta: "MySQL · Foundations",
    action: "View course",
    href: "/courses",
    image: "/images/course-default.jpg",
    imageAlt: "Digital learning course illustration",
    imageBackground: "bg-[#071827]",
  },
];

export default function HomePage() {
  return (
    <MarketingLayout fullWidthContent>
      <div className="w-full bg-white text-[#0f172a]">
        <section className="bg-[#f8faff]">
          <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-9 sm:px-8 sm:py-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-9 lg:px-10 lg:py-12">
            <div className="max-w-xl">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#373dbb]">
                <span className="h-0.5 w-5 bg-[#f59e0b]" aria-hidden="true" />
                Learn with purpose
              </p>
              <h1 className="mt-3 max-w-[520px] text-[34px] font-semibold leading-[1.12] text-[#0f172a] sm:text-[38px]">
                Build skills for what comes next.
              </h1>
              <p className="mt-3 max-w-[470px] text-[15px] leading-6 text-[#58677d]">
                Clear courses, expert guidance, and practical learning to help you move forward with confidence.
              </p>

              <form action="/courses" method="get" className="mt-5 flex min-h-12 max-w-[490px] items-center gap-2 rounded-md border border-[#dce3ee] bg-white p-1.5 shadow-[0_3px_10px_rgba(34,45,74,0.04)]">
                <label className="flex min-w-0 flex-1 items-center gap-2 px-2">
                  <Search className="h-[18px] w-[18px] shrink-0 text-[#8390a2]" aria-hidden="true" />
                  <span className="sr-only">Search courses</span>
                  <input
                    name="search"
                    placeholder="What would you like to learn?"
                    className="h-9 min-w-0 flex-1 bg-transparent text-sm text-[#0f172a] outline-none placeholder:text-[#8793a4]"
                  />
                </label>
                <button type="submit" className="min-h-9 shrink-0 rounded px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#2e34a4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb] focus-visible:ring-offset-2 bg-[#373dbb] sm:px-4">
                  Search courses
                </button>
              </form>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#6a7890]">
                <Link href="/courses" className="inline-flex items-center gap-1 font-semibold text-[#373dbb] hover:text-[#2e34a4]">
                  Explore courses <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <span>Learn at your own pace</span>
              </div>
            </div>

            <div className="relative mx-auto min-h-[245px] w-full max-w-[540px] overflow-hidden rounded-lg bg-[#e8ebff] sm:min-h-[285px]">
              <div className="absolute right-[8%] top-[11%] h-[145px] w-[215px] rotate-[-25deg] rounded-[50%] border-2 border-white/90 sm:right-[10%]">
                <span className="absolute inset-0 rotate-[58deg] rounded-[50%] border-2 border-white/85" />
              </div>
              <div className="absolute right-[24%] top-[15%] h-16 w-16 rounded-full bg-[#f6bd4d] shadow-[0_0_0_12px_rgba(246,189,77,0.2)]" />
              <div className="absolute bottom-[22%] left-[13%] h-[92px] w-[205px] -rotate-3 skew-y-[-7deg] rounded-lg bg-gradient-to-r from-[#373dbb] via-[#373dbb] to-[#4b52cd] shadow-[0_18px_26px_rgba(36,45,137,0.24)]">
                <span className="absolute bottom-2 left-1/2 top-2 border-l-2 border-[#aab0ff]" />
                <span className="absolute inset-x-5 bottom-3.5 top-3.5 border-y border-white/60" />
              </div>
              <div className="absolute bottom-[43%] left-[51%] h-[84px] w-[55px] rotate-[32deg] rounded-[90%_0_90%_0] bg-[#60a88d]" />
              <div className="absolute left-[14%] top-[19%] h-2 w-2 rounded-full bg-white shadow-[26px_13px_0_white,48px_-7px_0_white,80px_14px_0_white]" />
              <div className="absolute bottom-3 right-3 z-10 flex gap-1.5 sm:bottom-4 sm:right-4">
                <div className="rounded border border-white/70 bg-white/95 px-2.5 py-2 text-[11px] text-[#53617a] shadow-sm"><strong className="mr-1 text-sm font-semibold text-[#373dbb]">120+</strong> lessons</div>
                <div className="rounded border border-white/70 bg-white/95 px-2.5 py-2 text-[11px] text-[#53617a] shadow-sm"><strong className="mr-1 text-sm font-semibold text-[#373dbb]">30+</strong> learning paths</div>
              </div>
              <span className="sr-only">Illustration representing learning and discovery</span>
            </div>
          </div>
        </section>

        <section className="bg-white py-7 sm:py-9" aria-labelledby="learning-paths-title">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
            <div className="grid gap-5 rounded-xl bg-[#f1f4fa] p-4 sm:p-5 lg:grid-cols-[0.78fr_2.22fr] lg:items-center lg:gap-7 lg:p-5 xl:gap-8">
              <div className="max-w-sm">
                <h2 id="learning-paths-title" className="text-[25px] font-semibold leading-tight text-[#0f172a]">Gain the skills employers want</h2>
                <p className="mt-3 text-sm leading-6 text-[#475569]">Explore practical courses that build your knowledge and help you move toward your goals.</p>
                <Link href="/courses" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#1557c0] hover:text-[#10469c]">
                  Explore courses <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="min-w-0">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap gap-2" aria-label="Course subjects">
                    <Link href="/courses" className="rounded-full bg-[#17202d] px-3 py-1.5 text-xs font-semibold text-white">All</Link>
                    {subjects.map((subject) => (
                      <Link key={subject} href="/courses" className="rounded-full border border-[#cbd5e1] bg-white px-3 py-1.5 text-xs text-[#263246] transition-colors hover:border-[#373dbb] hover:text-[#373dbb]">{subject}</Link>
                    ))}
                  </div>
                  <Link href="/courses" className="inline-flex min-h-8 shrink-0 items-center gap-1 text-xs font-semibold text-[#1557c0] hover:text-[#10469c]">
                    Browse all courses <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {learningPaths.map((path) => {
                return (
                  <Link key={path.title} href={path.href} className="group flex h-full min-w-0 flex-col overflow-hidden rounded-lg border border-[#cbd5e1] bg-white p-2 transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb]">
                    <div className={`relative h-[104px] w-full shrink-0 overflow-hidden rounded-md ${path.imageBackground}`}>
                      <Image src={path.image} alt={path.imageAlt} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px" className="object-contain transition-transform duration-300 group-hover:scale-[1.02]" />
                    </div>
                    <div className="flex min-h-[146px] flex-1 flex-col px-2 pb-1 pt-2.5">
                      <p className="text-[10px] font-semibold tracking-[0.04em] text-[#373dbb]">{path.eyebrow}</p>
                      <h3 className="mt-1 text-[13px] font-semibold leading-[1.2] text-[#1e293b]">{path.title}</h3>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-[#64748b]">{path.description}</p>
                      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-1.5 gap-y-1 border-t border-[#edf0f4] pt-2 text-[10px] text-[#69798e]">
                        <span>{path.meta}</span><span className="font-medium text-[#373dbb]">{path.action}</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
              </div>
            </div>
          </div>
        </section>

        <TestimonialCarousel />
      </div>
    </MarketingLayout>
  );
}
