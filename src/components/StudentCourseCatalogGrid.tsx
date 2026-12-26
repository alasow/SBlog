"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Search,
} from "lucide-react";
import CheckoutModal from "@/components/CheckoutModal";
import { useCart } from "@/lib/cart-store";
import type { CourseAccessRow } from "@/lib/course-access";
import categories from "@/data/categories.json";
import { courseMeta } from "@/data/courseMeta";

const allCategories = "All courses";

export default function StudentCourseCatalogGrid({
  courses,
  viewerRole = "student",
}: {
  courses: CourseAccessRow[];
  viewerRole?: "student" | "teacher" | "admin" | "public";
}) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState(allCategories);
  const [busyCourseId, setBusyCourseId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [localCourses, setLocalCourses] = useState(courses);
  const addToCart = useCart((state) => state.add);
  const cartItems = useCart((state) => state.items);
  const router = useRouter();

  const categoryNames = useMemo(
    () => Array.from(new Set(localCourses.map((course) => getCourseCategory(course)))),
    [localCourses]
  );
  const filteredCourses = localCourses.filter((course) => {
    const category = getCourseCategory(course);
    const matchesCategory = activeCategory === allCategories || category === activeCategory;
    const text = `${course.title} ${course.description ?? ""} ${category}`.toLowerCase();
    return matchesCategory && text.includes(query.trim().toLowerCase());
  });

  async function enroll(course: CourseAccessRow) {
    setBusyCourseId(course.id);
    setError(null);
    try {
      const response = await fetch("/api/courses/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId: course.id }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        setError(result?.error ?? "We could not enroll you in this course. Please try again.");
        return;
      }
      setLocalCourses((current) => current.map((item) => item.id === course.id
        ? { ...item, enrolled: true, access_label: "Enrolled" }
        : item));
      router.refresh();
    } catch {
      setError("We could not reach the course service. Check your connection and try again.");
    } finally {
      setBusyCourseId(null);
    }
  }

  function addCourseToCart(course: CourseAccessRow) {
    addToCart({ courseId: course.id, title: course.title, price: course.price });
    setCheckoutOpen(true);
  }

  return (
    <section aria-label="Course catalog" className="min-w-0">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Filter by subject">
          {[allCategories, ...categoryNames].map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              aria-pressed={activeCategory === category}
              className={`inline-flex min-h-9 shrink-0 items-center rounded-full border px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb] focus-visible:ring-offset-2 ${activeCategory === category ? "border-[#373dbb] bg-[#373dbb] text-white" : "border-[#dce2ed] bg-white text-[#53627a] hover:border-[#aab2ef] hover:text-[#373dbb]"}`}
            >
              {category}
            </button>
          ))}
        </div>
        <label className="relative block w-full shrink-0 sm:w-[260px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8794aa]" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search courses or subjects"
            aria-label="Search courses or subjects"
            className="h-10 w-full rounded-md border border-[#dce2ed] bg-white pl-10 pr-3 text-sm text-[#172033] placeholder:text-[#8794aa] focus:border-[#7d83d5] focus:outline-none focus:ring-2 focus:ring-[#eef0ff]"
          />
        </label>
      </div>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#65748b]">
        <p><span className="font-semibold text-[#26344b]">{filteredCourses.length}</span> {filteredCourses.length === 1 ? "course" : "courses"} available</p>
      </div>

      {error && <p role="alert" className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      {filteredCourses.length ? (
        <div className={`grid grid-cols-1 gap-3 ${viewerRole === "public" ? "sm:grid-cols-[repeat(auto-fill,minmax(205px,205px))]" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
          {filteredCourses.map((course) => (
            <CatalogCourseCard
              key={course.id}
              course={course}
              viewerRole={viewerRole}
              busy={busyCourseId === course.id}
              inCart={cartItems.some((item) => item.courseId === course.id)}
              onEnroll={() => void enroll(course)}
              onAddToCart={() => addCourseToCart(course)}
            />
          ))}
        </div>
      ) : localCourses.length ? (
        <div className="rounded-lg border border-dashed border-[#d7deea] bg-white px-6 py-12 text-center">
          <Search className="mx-auto h-7 w-7 text-[#8794aa]" aria-hidden="true" />
          <h2 className="mt-3 text-sm font-semibold text-[#172033]">No courses match your search</h2>
          <p className="mt-1 text-xs text-[#718096]">Try another title or choose a different subject.</p>
          <button type="button" onClick={() => { setQuery(""); setActiveCategory(allCategories); }} className="mt-4 inline-flex min-h-9 items-center rounded-md border border-[#cfd6ea] px-3.5 text-xs font-semibold text-[#373dbb] hover:bg-[#f5f6ff]">Clear filters</button>
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-[#d7deea] bg-white px-6 py-14 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-lg bg-[#eef0ff] text-[#373dbb]"><GraduationCap className="h-6 w-6" aria-hidden="true" /></span>
          <h2 className="mt-4 text-base font-semibold text-[#172033]">No courses are available yet</h2>
          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-[#65748b]">New courses will appear in the catalog when they are published.</p>
        </div>
      )}

      {checkoutOpen && <CheckoutModal onClose={() => setCheckoutOpen(false)} />}
    </section>
  );
}
function CatalogCourseCard({
  course,
  viewerRole,
  busy,
  inCart,
  onEnroll,
  onAddToCart,
}: {
  course: CourseAccessRow;
  viewerRole: "student" | "teacher" | "admin" | "public";
  busy: boolean;
  inCart: boolean;
  onEnroll: () => void;
  onAddToCart: () => void;
}) {
  const accessible = course.enrolled || course.purchased || course.plan_unlocked;
  const category = getCourseCategory(course);
  const isPublicCatalog = viewerRole === "public";

  return (
    <article className={`group flex min-w-0 flex-col overflow-hidden rounded-md border border-[#dfe5ef] bg-white transition-colors hover:border-[#b9c1ec] ${isPublicCatalog ? "h-[266px]" : "h-[316px]"}`}>
      <Link href={`/courses/${course.slug}`} aria-label={`View ${course.title} details`} className={`relative block shrink-0 overflow-hidden bg-[#eef0ff] ${isPublicCatalog ? "h-[104px]" : "h-[108px]"}`}>
        <Image src={getCourseImage(course)} alt={`${course.title} course artwork`} fill sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw" className="object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
        <span className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-sm ${accessible ? "bg-white/95 text-[#315f52]" : "bg-white/95 text-[#4f5e77]"}`}>
          {viewerRole === "student" && accessible && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
          {viewerRole !== "student"
            ? course.is_paid ? "Premium" : "Free"
            : accessible ? course.enrolled ? "Enrolled" : course.purchased ? "Purchased" : "Plan access" : course.is_paid ? "Premium" : "Free to enroll"}
        </span>
      </Link>
      <div className={`flex flex-1 flex-col ${isPublicCatalog ? "p-3" : "p-4"}`}>
        <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#697793]">{category}</p>
        <h2 className={`mt-1 line-clamp-2 font-semibold leading-5 text-[#172033] ${isPublicCatalog ? "min-h-9 text-[14px]" : "mt-1.5 min-h-10 text-[15px]"}`}>{course.title}</h2>
        <p className={`line-clamp-2 text-xs leading-5 text-[#65748b] ${isPublicCatalog ? "mt-1 min-h-9" : "mt-2 min-h-10"}`}>{course.description || "Explore course lessons and learn at your own pace."}</p>
        <div className={`mt-auto flex items-center justify-between gap-2 border-t border-[#edf0f5] text-[11px] text-[#65748b] ${isPublicCatalog ? "pt-2" : "pt-3"}`}>
          <span>{course.is_paid ? `$${(course.price / 100).toFixed(2)}` : "Free"}</span>
          {isPublicCatalog ? (
            <Link href={`/courses/${course.slug}`} className="inline-flex min-h-7 items-center gap-1 font-semibold text-[#373dbb] hover:underline">View course <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
          ) : (
            <Link href={`/courses/${course.slug}`} className="inline-flex items-center gap-1 font-medium text-[#373dbb] hover:underline">Course details <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
          )}
        </div>
        {!isPublicCatalog && (viewerRole !== "student" ? (
          <Link href={`/courses/${course.slug}`} className="mt-3 inline-flex min-h-9 items-center justify-center gap-2 rounded-md border border-[#cfd6ea] px-3 text-xs font-semibold text-[#373dbb] hover:bg-[#f5f6ff]"><BookOpen className="h-4 w-4" aria-hidden="true" />Preview course</Link>
        ) : accessible ? (
          <Link href={`/lessons/${course.slug}`} className="mt-3 inline-flex min-h-9 items-center justify-center gap-2 rounded-md bg-[#373dbb] px-3 text-xs font-semibold text-white hover:bg-[#2e34a4]"><BookOpen className="h-4 w-4" aria-hidden="true" />Open course</Link>
        ) : course.can_enroll ? (
          <button type="button" onClick={onEnroll} disabled={busy} className="mt-3 inline-flex min-h-9 items-center justify-center gap-2 rounded-md bg-[#373dbb] px-3 text-xs font-semibold text-white hover:bg-[#2e34a4] disabled:cursor-wait disabled:opacity-60"><CheckCircle2 className="h-4 w-4" aria-hidden="true" />{busy ? "Enrolling..." : "Enroll in course"}</button>
        ) : (
          <button type="button" onClick={onAddToCart} className="mt-3 inline-flex min-h-9 items-center justify-center gap-2 rounded-md border border-[#cfd6ea] px-3 text-xs font-semibold text-[#373dbb] hover:bg-[#f5f6ff]"><BookOpen className="h-4 w-4" aria-hidden="true" />{inCart ? "Continue to checkout" : "Add to cart"}</button>
        ))}
      </div>
    </article>
  );
}
function getCourseCategory(course: CourseAccessRow) {
  const normalize = (value: string) => value.toLowerCase().replace(/[_\s]+/g, "-").replace(/[^a-z0-9-]/g, "");
  const slug = normalize(course.slug);
  const title = normalize(course.title);
  const category = categories.find((item) => {
    const keys = [item.id, item.slug, item.name].map((value) => normalize(String(value)));
    return keys.includes(slug) || keys.includes(title) || title.includes(normalize(item.name));
  });
  return category?.name.replaceAll("_", " ") ?? "Other";
}

function getCourseImage(course: CourseAccessRow) {
  const normalize = (value: string) => value.toLowerCase().replace(/[_\s]+/g, "-").replace(/[^a-z0-9-]/g, "");
  const slug = normalize(course.slug);
  const title = normalize(course.title);
  const category = categories.find((item) => {
    const keys = [item.id, item.slug, item.name].map((value) => normalize(String(value)));
    return keys.includes(slug) || keys.includes(title) || title.includes(normalize(item.name));
  });
  const image = category ? courseMeta[category.id]?.logo : undefined;
  if (image) return image;
  const detail = `${course.title} ${course.description ?? ""}`.toLowerCase();
  if (/python|program/.test(detail)) return "/CourseSideBarlogos/PythonCourse.jpg";
  if (/math|algebra|equation|function/.test(detail)) return "/CourseSideBarlogos/math.svg";
  if (/database|mysql|sql/.test(detail)) return "/CourseSideBarlogos/python-introduction.svg";
  return "/images/course-default.jpg";
}
