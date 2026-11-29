"use client";

import Image from "next/image";
import { BookOpen, Clock3, ShoppingCart } from "lucide-react";
import { useState } from "react";
import CheckoutModal from "@/components/CheckoutModal";
import { useCart } from "@/lib/cart-store";

type FeaturedCourse = {
  id: number;
  title: string;
  description?: string | null;
  image?: string | null;
  price: number;
};

export default function CourseCard({ course }: { course: FeaturedCourse }) {
  const add = useCart((state) => state.add);
  const items = useCart((state) => state.items);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const inCart = items.some((item) => item.courseId === course.id);

  return (
    <>
      <article className="group flex min-h-[318px] flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
        <div className="relative h-24 overflow-hidden bg-gray-100">
          <Image
            src={course.image || "/images/course-default.jpg"}
            alt={course.title}
            fill
            className="object-cover"
            priority={false}
          />
          <span className="absolute left-3 top-3 rounded-md bg-white/95 px-2 py-1 text-[11px] font-bold text-emerald-700 shadow-sm">
            Featured
          </span>
        </div>

        <div className="flex flex-1 flex-col p-4">
          <h3 className="line-clamp-2 min-h-10 text-[15px] font-bold leading-snug text-gray-950 group-hover:text-emerald-700">
            {course.title}
          </h3>

          <p className="mt-2 line-clamp-2 min-h-10 text-[13px] leading-5 text-gray-600">
            {course.description ?? "Structured course for students."}
          </p>

          <div className="my-3 grid grid-cols-3 gap-2 border-y border-gray-100 py-2.5 text-[11px] text-gray-600">
            <span>
              <strong className="block text-gray-950">Beginner</strong>
              Level
            </span>
            <span>
              <strong className="flex items-center gap-1 text-gray-950">
                <Clock3 size={13} />
                6 weeks
              </strong>
              Pace
            </span>
            <span>
              <strong className="block text-gray-950">
                ${(course.price / 100).toFixed(2)}
              </strong>
              Access
            </span>
          </div>

          <button
            onClick={() => {
              add({
                courseId: course.id,
                title: course.title,
                price: course.price,
              });
              setCheckoutOpen(true);
            }}
            className="mt-auto inline-flex w-full items-center justify-center gap-2 rounded-md bg-emerald-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            {inCart ? <BookOpen size={16} /> : <ShoppingCart size={16} />}
            {inCart ? "View Cart" : "Add to Cart"}
          </button>
        </div>
      </article>

      {checkoutOpen && <CheckoutModal onClose={() => setCheckoutOpen(false)} />}
    </>
  );
}
