import CourseCard from "@/components/CourseCard";
import { pool } from "@/lib/db";
import Link from "next/link";

type Course = {
  id: number;
  title: string;
  description?: string | null;
  price: number;
  is_paid: boolean;
  image?: string | null;
};

const sampleCourses: Course[] = [
  {
    id: -1,
    title: "Data Analysis Foundations",
    description: "Learn how to clean data, read patterns, and explain insights clearly.",
    price: 0,
    is_paid: false,
    image: "/images/course-default.jpg",
  },
  {
    id: -2,
    title: "Python Practice Lab",
    description: "Build confidence with small Python exercises and beginner projects.",
    price: 900,
    is_paid: true,
    image: "/CourseSideBarlogos/PythonCourse.jpg",
  },
  {
    id: -3,
    title: "Study Skills for Students",
    description: "Plan your learning, track progress, and prepare for quizzes with structure.",
    price: 0,
    is_paid: false,
    image: "/illustrations/learning.jpg",
  },
  {
    id: -4,
    title: "Math Problem Solving",
    description: "Practice equations, functions, and patterns with guided examples.",
    price: 1200,
    is_paid: true,
    image: "/images/course-default.jpg",
  },
];

export default async function CoursesPanel() {
  const res = await pool.query<Course>(`
    SELECT id, title, description, price, is_paid
    FROM courses
    ORDER BY created_at DESC
    LIMIT 4
  `);

  const visibleCourses = [...res.rows];
  for (const sample of sampleCourses) {
    if (visibleCourses.length >= 4) break;
    visibleCourses.push(sample);
  }

  const sliderCourses = [
    ...visibleCourses,
    ...visibleCourses,
    ...visibleCourses,
    ...visibleCourses,
  ];

  return (
    <section className="mx-auto mt-8 w-full max-w-6xl rounded-2xl border border-gray-200 bg-white px-4 py-6 shadow-sm md:px-6">
      <div className="mb-5 flex flex-col items-center justify-center gap-2 text-center">
        <h2 className="text-xl font-bold text-gray-950">Featured Courses</h2>

        <Link
          href="/courses"
          className="text-sm font-semibold text-emerald-600 hover:underline"
        >
          View all -&gt;
        </Link>
      </div>

      <div className="courses-panel-marquee mx-auto max-w-[1100px] overflow-hidden">
        <div className="courses-panel-track flex w-max items-stretch gap-5">
          {sliderCourses.map((course, index) => (
            <div
              key={`${course.id}-${index}`}
              className="w-[260px] shrink-0"
            >
              <CourseCard course={course} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
