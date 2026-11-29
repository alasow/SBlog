"use client";

import Link from "next/link";
import { BookOpen, CheckCircle2, ShoppingCart } from "lucide-react";
import { useCart } from "@/lib/cart-store";

type CourseDetailActionsProps = {
  courseId: number;
  title: string;
  price: number;
  isPaid: boolean;
  canEnroll: boolean;
  signedIn: boolean;
};

export default function CourseDetailActions({
  courseId,
  title,
  price,
  isPaid,
  canEnroll,
  signedIn,
}: CourseDetailActionsProps) {
  const addToCart = useCart((state) => state.add);
  const inCart = useCart((state) =>
    state.items.some((item) => item.courseId === courseId)
  );

  if (!isPaid || canEnroll) {
    return (
      <Link
        href={signedIn ? "/my-courses" : "/login"}
        className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#373dbb] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2e34a4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb] focus-visible:ring-offset-2"
      >
        <CheckCircle2 size={18} />
        {signedIn ? "Start learning" : "Sign in to enroll"}
      </Link>
    );
  }

  return (
    <button
      onClick={() => addToCart({ courseId, title, price })}
      className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#373dbb] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2e34a4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb] focus-visible:ring-offset-2"
    >
      {inCart ? <BookOpen size={18} /> : <ShoppingCart size={18} />}
      {inCart ? "Added to cart" : "Add to cart"}
    </button>
  );
}
