"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Gauge,
  GraduationCap,
  Search,
  Star,
  Timer,
} from "lucide-react";
import type { CourseAccessRow } from "@/lib/course-access";
import { useCart } from "@/lib/cart-store";

type ActiveCourse = {
  course: CourseAccessRow;
  rect: DOMRect;
};

const sampleCourses: CourseAccessRow[] = [
  {
    id: -1,
    slug: "sample-data-analysis",
    title: "Data Analysis Foundations",
    description: "Clean data, find patterns, and explain insights with simple practice projects.",
    price: 0,
    is_paid: false,
    enrolled: false,
    purchased: false,
    plan_unlocked: false,
    can_enroll: true,
    access_label: "Free",
  },
  {
    id: -2,
    slug: "sample-python-practice",
    title: "Python Practice Lab",
    description: "Practice Python basics with guided examples, exercises, and small projects.",
    price: 900,
    is_paid: true,
    enrolled: false,
    purchased: false,
    plan_unlocked: false,
    can_enroll: false,
    access_label: "Premium",
  },
  {
    id: -3,
    slug: "sample-study-skills",
    title: "Student Study Skills",
    description: "Build a learning routine, organize notes, and prepare for quizzes confidently.",
    price: 0,
    is_paid: false,
    enrolled: false,
    purchased: false,
    plan_unlocked: false,
    can_enroll: true,
    access_label: "Free",
  },
  {
    id: -4,
    slug: "sample-math-solving",
    title: "Math Problem Solving",
    description: "Strengthen equations, patterns, and functions with clear worked examples.",
    price: 1200,
    is_paid: true,
    enrolled: false,
    purchased: false,
    plan_unlocked: false,
    can_enroll: false,
    access_label: "Premium",
  },
];

const featuredSampleCourses: CourseAccessRow[] = [
  {
    ...sampleCourses[0],
    id: -11,
    slug: "sample-free-algebra",
    title: "Algebra Starter Course",
    description: "Learn variables, equations, and patterns with friendly examples.",
    price: 0,
    is_paid: false,
    can_enroll: true,
    access_label: "Free",
  },
  {
    ...sampleCourses[2],
    id: -12,
    slug: "sample-learning-plan",
    title: "Learning Plan for Students",
    description: "Build study habits, track progress, and prepare for practice quizzes.",
    price: 0,
    is_paid: false,
    can_enroll: true,
    access_label: "Free",
  },
  {
    ...sampleCourses[0],
    id: -13,
    slug: "sample-python-intro-free",
    title: "Python Intro Mini Course",
    description: "Start Python with simple syntax, output, variables, and examples.",
    price: 0,
    is_paid: false,
    can_enroll: true,
    access_label: "Free",
  },
  {
    ...sampleCourses[2],
    id: -14,
    slug: "sample-quiz-foundation",
    title: "Quiz Foundation Skills",
    description: "Practice reading questions, choosing strategies, and reviewing answers.",
    price: 0,
    is_paid: false,
    can_enroll: true,
    access_label: "Free",
  },
];

const bestSellerSampleCourses: CourseAccessRow[] = [
  {
    ...sampleCourses[1],
    id: -21,
    slug: "sample-python-projects",
    title: "Python Projects Bootcamp",
    description: "Build practical beginner projects while learning Python step by step.",
    price: 1500,
    is_paid: true,
    can_enroll: false,
    access_label: "Premium",
  },
  {
    ...sampleCourses[3],
    id: -22,
    slug: "sample-advanced-math",
    title: "Advanced Math Practice",
    description: "Strengthen functions, graph reading, and multi-step equation solving.",
    price: 1800,
    is_paid: true,
    can_enroll: false,
    access_label: "Premium",
  },
  {
    ...sampleCourses[1],
    id: -23,
    slug: "sample-scholarship-prep",
    title: "Scholarship Prep Skills",
    description: "Prepare applications, essays, and study plans for global opportunities.",
    price: 2200,
    is_paid: true,
    can_enroll: false,
    access_label: "Premium",
  },
  {
    ...sampleCourses[3],
    id: -24,
    slug: "sample-test-readiness",
    title: "Standard Test Readiness",
    description: "Practice timing, question strategy, and review techniques for exams.",
    price: 2000,
    is_paid: true,
    can_enroll: false,
    access_label: "Premium",
  },
];

const courseImages = [
  "/images/course-default.jpg",
  "/CourseSideBarlogos/PythonCourse.jpg",
  "/illustrations/learning.jpg",
];

export default function CourseCatalogClient({
  courses,
  signedIn,
}: {
  courses: CourseAccessRow[];
  signedIn: boolean;
}) {
  const [busyCourseId, setBusyCourseId] = useState<number | null>(null);
  const [localCourses, setLocalCourses] = useState(courses);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"popular" | "featured" | "best">("popular");
  const [activeCourse, setActiveCourse] = useState<ActiveCourse | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const router = useRouter();
  const addToCart = useCart((state) => state.add);
  const baseTabCourses = localCourses.filter((course) => {
    if (tab === "featured") return !course.is_paid;
    if (tab === "best") return course.is_paid;
    return true;
  });
  const fillSamples =
    tab === "featured"
      ? featuredSampleCourses
      : tab === "best"
      ? bestSellerSampleCourses
      : sampleCourses;
  const tabbedCourses =
    baseTabCourses.length >= 4
      ? baseTabCourses
      : [
          ...baseTabCourses,
          ...fillSamples.slice(0, 4 - baseTabCourses.length),
        ];

  const filteredCourses = tabbedCourses.filter((course) => {
    const search = query.trim().toLowerCase();
    if (!search) return true;
    return (
      course.title.toLowerCase().includes(search) ||
      (course.description ?? "").toLowerCase().includes(search)
    );
  });

  function slide(direction: "left" | "right") {
    carouselRef.current?.scrollBy({
      left: direction === "left" ? -296 : 296,
      behavior: "smooth",
    });
  }

  function keepDetailsOpen() {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
  }

  function closeDetailsSoon() {
    closeTimerRef.current = setTimeout(() => setActiveCourse(null), 120);
  }

  async function enroll(course: CourseAccessRow) {
    if (!signedIn) {
      router.push("/login");
      return;
    }

    setBusyCourseId(course.id);
    try {
      const res = await fetch("/api/courses/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId: course.id }),
      });

      if (!res.ok) {
        if (res.status === 401) router.push("/login");
        return;
      }

      setLocalCourses((items) =>
        items.map((item) =>
          item.id === course.id
            ? { ...item, enrolled: true, access_label: "Enrolled" }
            : item
        )
      );
      setActiveCourse((active) =>
        active?.course.id === course.id
          ? {
              ...active,
              course: {
                ...active.course,
                enrolled: true,
                access_label: "Enrolled",
              },
            }
          : active
      );
      router.refresh();
    } finally {
      setBusyCourseId(null);
    }
  }

  return (
    <>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3 border-b border-emerald-500/70">
        <div className="flex gap-5 overflow-x-auto text-sm font-semibold text-gray-500 sm:text-base">
          {[
            ["popular", "Most Popular"],
            ["featured", "Featured"],
            ["best", "Best Seller"],
          ].map(([value, label]) => (
            <button
              key={value}
              onClick={() => setTab(value as "popular" | "featured" | "best")}
              className={`whitespace-nowrap border-b-4 px-2 pb-2 transition ${
                tab === value
                  ? "border-emerald-500 text-gray-950"
                  : "border-transparent hover:text-black"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <label className="relative mb-2 block w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search courses"
            className="h-9 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
        </label>
      </div>

      <div className="relative">
        <button
          onClick={() => slide("left")}
          className="absolute -left-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 shadow-lg hover:text-emerald-600 lg:inline-flex"
          title="Previous courses"
        >
          <ChevronLeft size={22} />
        </button>

        <div
          ref={carouselRef}
          className="mx-auto flex max-w-[1170px] snap-x snap-mandatory justify-center gap-4 overflow-x-auto scroll-smooth px-1 pb-4 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {filteredCourses.map((course) => {
            const image = courseImages[Math.abs(course.id) % courseImages.length];
            const rating = course.is_paid ? "4.8" : "4.7";
            const hours = course.is_paid ? 36 + course.id * 4 : 12 + course.id * 3;
            const level = course.is_paid ? "Intermediate" : "Beginner";

            return (
              <article
                key={course.id}
                onMouseEnter={(event) => {
                  keepDetailsOpen();
                  setActiveCourse({
                    course,
                    rect: event.currentTarget.getBoundingClientRect(),
                  });
                }}
                onMouseLeave={closeDetailsSoon}
                className="w-[280px] shrink-0 snap-start overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="rounded-2xl bg-white p-3 shadow-sm">
                  <Link
                    href={`/courses/${course.slug}`}
                    className="relative block h-[130px] overflow-hidden rounded-xl bg-slate-950"
                  >
                    <Image
                      src={image}
                      alt={course.title}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute bottom-3 left-3 flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500 text-white">
                      <GraduationCap size={24} />
                    </div>
                  </Link>

                  <div className="px-3 py-3">
                    <Link
                      href={`/courses/${course.slug}`}
                      className="line-clamp-2 min-h-[40px] text-base font-bold leading-snug text-gray-950 hover:text-emerald-700"
                    >
                      {course.title}
                    </Link>
                    <p className="mt-2 line-clamp-2 min-h-10 text-[13px] leading-5 text-gray-600">
                      {course.description ?? "Structured course for students."}
                    </p>

                    <div className="mt-3 flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-600">
                        <GraduationCap size={14} />
                        Course Program
                      </span>
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-orange-600">
                        <Star size={14} fill="currentColor" />
                        {rating}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between px-5 py-3 text-[13px] text-gray-600">
                  <span className="inline-flex items-center gap-2">
                    <Gauge size={16} />
                    {level}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Timer size={16} />
                    {hours} hours
                  </span>
                </div>
              </article>
            );
          })}

          {filteredCourses.length === 0 && (
            <div className="min-w-full rounded-md border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
              <p className="font-semibold text-gray-900">No courses found</p>
              <p className="mt-1 text-sm text-gray-600">
                Try another course title or topic.
              </p>
            </div>
          )}
        </div>

        <button
          onClick={() => slide("right")}
          className="absolute -right-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 shadow-lg hover:text-emerald-600 lg:inline-flex"
          title="Next courses"
        >
          <ChevronRight size={22} />
        </button>

        <div className="mt-2 flex justify-center gap-3 lg:hidden">
          <button
            onClick={() => slide("left")}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 shadow"
            title="Previous courses"
          >
            <ChevronLeft size={22} />
          </button>
          <button
            onClick={() => slide("right")}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 shadow"
            title="Next courses"
          >
            <ChevronRight size={22} />
          </button>
        </div>
      </div>

      {activeCourse && (
        <CourseHoverDetails
          active={activeCourse}
          busy={busyCourseId === activeCourse.course.id}
          signedIn={signedIn}
          onEnroll={() => enroll(activeCourse.course)}
          onAddToCart={() =>
            addToCart({
              courseId: activeCourse.course.id,
              title: activeCourse.course.title,
              price: activeCourse.course.price,
            })
          }
          onMouseEnter={keepDetailsOpen}
          onMouseLeave={closeDetailsSoon}
        />
      )}
    </>
  );
}

function CourseHoverDetails({
  active,
  busy,
  signedIn,
  onEnroll,
  onAddToCart,
  onMouseEnter,
  onMouseLeave,
}: {
  active: ActiveCourse;
  busy: boolean;
  signedIn: boolean;
  onEnroll: () => void;
  onAddToCart: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}) {
  const course = active.course;
  const canStart = course.enrolled || course.plan_unlocked || course.purchased;
  const canEnroll = course.can_enroll && !canStart;
  const panelWidth = 360;
  const panelHeight = 500;
  const gap = 20;
  const opensLeft = active.rect.right + gap + panelWidth > window.innerWidth;
  const left = opensLeft
    ? Math.max(16, active.rect.left - panelWidth - gap)
    : active.rect.right + gap;
  const cardCenter = active.rect.top + active.rect.height / 2;
  const top = Math.max(
    80,
    Math.min(cardCenter - panelHeight / 2, window.innerHeight - panelHeight - 18)
  );
  const arrowTop = Math.max(48, Math.min(cardCenter - top - 12, panelHeight - 72));

  return (
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className="fixed z-[120] w-[360px] rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl"
      style={{ left, top }}
    >
      <div
        className={`absolute h-6 w-6 rotate-45 bg-white ${
          opensLeft
            ? "-right-3 border-r border-t border-gray-200"
            : "-left-3 border-b border-l border-gray-200"
        }`}
        style={{ top: arrowTop }}
      />

      <h3 className="text-xl font-bold leading-snug text-gray-950">
        {course.title}
      </h3>
      <div className="mt-3 flex flex-wrap gap-2">
        <span className="rounded-md bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
          {course.is_paid ? "Premium" : "Free"}
        </span>
        <span className="rounded-md bg-cyan-100 px-3 py-1 text-xs font-bold text-cyan-800">
          Bestseller
        </span>
      </div>

      <p className="mt-3 text-sm font-semibold text-emerald-700">
        Updated May 2026
      </p>
      <p className="mt-3 text-sm text-gray-600">
        {course.is_paid ? "10.5 total hours" : "4.5 total hours"} · All Levels ·
        Subtitles
      </p>
      <p className="mt-3 text-sm leading-6 text-gray-600">
        {course.description ??
          "Learn with structured lessons, guided practice, and clear student progress."}
      </p>

      <div className="mt-4 space-y-3 text-sm leading-6 text-gray-700">
        {[
          "Build a clear foundation with practical examples.",
          "Practice with organized lessons and real student exercises.",
          "Use this course as part of your free or paid learning plan.",
        ].map((item) => (
          <div key={item} className="flex gap-3">
            <Check className="mt-1 h-4 w-4 shrink-0 text-gray-800" />
            <span>{item}</span>
          </div>
        ))}
      </div>

      <div className="mt-5">
        <Link
          href={`/courses/${course.slug}`}
          className="mb-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-bold text-gray-800 hover:border-emerald-500 hover:text-emerald-700"
        >
          <BookOpen size={18} />
          View course
        </Link>

        {canStart ? (
          <Link
            href={`/lessons/${course.slug}`}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
          >
            <BookOpen size={18} />
            Start course
          </Link>
        ) : canEnroll ? (
          <button
            onClick={onEnroll}
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            <CheckCircle2 size={18} />
            {busy ? "Enrolling..." : signedIn ? "Enroll course" : "Sign in to enroll"}
          </button>
        ) : (
          <button
            onClick={onAddToCart}
            className="inline-flex w-full items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
          >
            Add to cart
          </button>
        )}
      </div>
    </div>
  );
}
