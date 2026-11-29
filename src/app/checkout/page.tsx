"use client";

import { useCart } from "@/lib/cart-store";
import { useState } from "react";

export default function CheckoutPage() {
  const cart = useCart();
  const [method, setMethod] = useState<string | null>(null);
  const total = cart.items.reduce((sum, item) => sum + item.price, 0);

  async function pay() {
    if (!method) return;

    await fetch("/api/pay", {
      method: "POST",
        body: JSON.stringify({
          payment_method: method,
          items: cart.items,
          total,
        }),
    });

    cart.clear();
    window.location.href = "/payment/success";
  }

  return (
    <div className="max-w-xl mx-auto p-6 bg-white rounded shadow">
      <h1 className="text-xl font-bold mb-4">Checkout</h1>

      {cart.items.map(i => (
        <div key={i.courseId} className="flex justify-between">
          <span>{i.title}</span>
          <span>${i.price / 100}</span>
        </div>
      ))}

      <hr className="my-4" />

      <div className="font-bold">Total: ${total / 100}</div>

      <div className="mt-4 space-y-2">
        {["evc", "edahab", "wallet"].map(p => (
          <button
            key={p}
            onClick={() => setMethod(p)}
            className={`w-full py-2 rounded border
              ${method === p ? "bg-blue-600 text-white" : ""}`}
          >
            Pay with {p.toUpperCase()}
          </button>
        ))}
      </div>

      <button
        disabled={!method}
        onClick={pay}
        className="mt-6 w-full bg-green-600 text-white py-3 rounded disabled:opacity-40"
      >
        Confirm Payment
      </button>
    </div>
  );
}
