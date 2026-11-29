"use client";

import { useState } from "react";
import { ShoppingCart } from "lucide-react";
import CheckoutModal from "@/components/CheckoutModal";
import { useCart } from "@/lib/cart-store";

type CartCourse = {
  id: number;
  title: string;
  price: number;
};

export default function AddToCartButton({ course }: { course: CartCourse }) {
  const add = useCart((state) => state.add);
  const items = useCart((state) => state.items);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const inCart = items.some((item) => item.courseId === course.id);

  return (
    <>
      <button
        onClick={() => {
          add({
            courseId: course.id,
            title: course.title,
            price: course.price,
          });
          setCheckoutOpen(true);
        }}
        className="inline-flex items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
      >
        <ShoppingCart size={16} />
        {inCart ? "View Cart" : "Add to Cart"}
      </button>

      {checkoutOpen && <CheckoutModal onClose={() => setCheckoutOpen(false)} />}
    </>
  );
}
