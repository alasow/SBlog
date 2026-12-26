"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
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
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inCart = useCart((state) =>
    state.items.some((item) => item.courseId === courseId)
  );

  if (!isPaid || canEnroll) {
    if (!signedIn) return <Link href="/login" className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#373dbb] px-4 py-2.5 text-sm font-semibold text-white"><CheckCircle2 size={18} />Sign in to enroll</Link>;
    return <div className="w-full"><button type="button" disabled={busy} onClick={async () => {
      setBusy(true); setError("");
      try {
        const response = await fetch("/api/courses/enroll", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ courseId }) });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Enrollment failed.");
        router.push("/my-courses"); router.refresh();
      } catch (e) { setError(e instanceof Error ? e.message : "Enrollment failed."); }
      finally { setBusy(false); }
    }} className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#373dbb] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"><CheckCircle2 size={18} />{busy ? "Enrolling..." : "Start learning"}</button>
      {error && <p role="alert" className="mt-2 text-xs text-red-700">{error}</p>}</div>;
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
