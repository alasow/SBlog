"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, Trash2, X } from "lucide-react";
import { useCart } from "@/lib/cart-store";

export default function CheckoutModal({ onClose }: { onClose: () => void }) {
  const items = useCart(s => s.items);
  const remove = useCart(s => s.remove);
  const router = useRouter();
  const total = items.reduce((sum, item) => sum + item.price, 0);
  return <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 px-3">
    <section role="dialog" aria-modal="true" aria-labelledby="cart-title" className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-lg bg-white shadow-2xl">
      <div className="flex items-center justify-between border-b px-5 py-4"><div><h2 id="cart-title" className="text-lg font-semibold text-[#172033]">Course checkout</h2><p className="text-xs text-[#65748b]">Review your cart before payment.</p></div><button type="button" onClick={onClose} aria-label="Close checkout" className="rounded-md p-2 text-[#65748b] hover:bg-slate-100"><X size={18} /></button></div>
      <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">{items.length ? items.map(item => <div key={item.courseId} className="flex items-center justify-between gap-4 rounded-md border border-[#dbe3ef] p-3"><div><p className="text-sm font-semibold">{item.title}</p><p className="text-xs text-[#65748b]">${(item.price / 100).toFixed(2)}</p></div><button type="button" onClick={() => remove(item.courseId)} aria-label={`Remove ${item.title}`} className="rounded-md p-2 text-rose-700 hover:bg-rose-50"><Trash2 size={16} /></button></div>) : <p className="text-sm text-[#65748b]">Your cart is empty.</p>}</div>
      {items.length > 0 && <div className="space-y-3 border-t bg-[#f8faff] px-5 py-4"><div className="flex justify-between text-sm font-semibold"><span>Estimated total</span><span>${(total / 100).toFixed(2)}</span></div><button type="button" onClick={() => { onClose(); router.push("/checkout"); }} className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-md bg-[#373dbb] px-4 text-sm font-semibold text-white">Review checkout <ArrowRight size={16} /></button></div>}
    </section>
  </div>;
}
