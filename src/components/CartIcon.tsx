"use client";

import { ShoppingCart } from "lucide-react";
import { useState } from "react";
import CheckoutModal from "./CheckoutModal";
import { useCart } from "@/lib/cart-store";

export default function CartIcon() {
  const items = useCart(state => state.items);
  const [open, setOpen] = useState(false);
  const total = items.reduce((sum, item) => sum + item.price, 0);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="relative inline-flex items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-800 shadow-sm hover:border-blue-300 hover:text-blue-700"
      >
        <ShoppingCart className="h-4 w-4" />
        <span className="hidden sm:inline">
          {items.length > 0 ? `$${(total / 100).toFixed(2)}` : "Cart"}
        </span>

        {items.length > 0 && (
          <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs
            w-5 h-5 flex items-center justify-center rounded-full font-bold">
            {items.length}
          </span>
        )}
      </button>

      {open && <CheckoutModal onClose={() => setOpen(false)} />}
    </>
  );
}
