"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CreditCard, ShieldCheck, Trash2, X } from "lucide-react";
import { useCart } from "@/lib/cart-store";

const PAYMENTS = [
  { id: "evc", label: "EVC Plus" },
  { id: "edahab", label: "Edahab" },
  { id: "wallet", label: "Wallet" },
];

export default function CheckoutModal({ onClose }: { onClose: () => void }) {
  const items = useCart((state) => state.items);
  const remove = useCart((state) => state.remove);
  const clear = useCart((state) => state.clear);
  const router = useRouter();

  const [method, setMethod] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const total = items.reduce((sum, item) => sum + item.price, 0);

  async function pay() {
    if (!method || loading) return;

    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payment_method: method,
          items,
          total,
        }),
      });

      if (res.status === 401) {
        router.push("/login");
        return;
      }

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setError(body?.error ?? "Payment could not be completed.");
        return;
      }

      clear();
      onClose();
      router.push("/my-courses");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 px-3">
      <div className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-lg bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div>
            <h2 className="text-lg font-bold text-gray-950">Course checkout</h2>
            <p className="text-xs text-gray-500">
              Review your cart before enrollment is created.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
            title="Close checkout"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="rounded-md border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500">
              Your cart is empty.
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.courseId}
                  className="flex items-center justify-between gap-4 rounded-md border border-gray-200 p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-gray-950">
                      {item.title}
                    </p>
                    <p className="text-xs text-gray-500">
                      ${(item.price / 100).toFixed(2)}
                    </p>
                  </div>

                  <button
                    onClick={() => remove(item.courseId)}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={14} />
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="space-y-4 border-t bg-gray-50 px-5 py-4">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-gray-700">Total</span>
              <span className="text-lg font-bold text-gray-950">
                ${(total / 100).toFixed(2)}
              </span>
            </div>

            <div className="grid gap-2 sm:grid-cols-3">
              {PAYMENTS.map((payment) => (
                <button
                  key={payment.id}
                  onClick={() => setMethod(payment.id)}
                  className={`flex items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-semibold transition ${
                    method === payment.id
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-gray-300 bg-white text-gray-700 hover:border-blue-300"
                  }`}
                >
                  <CreditCard size={15} />
                  {payment.label}
                </button>
              ))}
            </div>

            {error && (
              <p className="rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
                {error}
              </p>
            )}

            <button
              disabled={!method || loading}
              onClick={pay}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-gray-950 px-4 py-3 text-sm font-bold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ShieldCheck size={17} />
              {loading ? "Processing..." : "Confirm and enroll"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
