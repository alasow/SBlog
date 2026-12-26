"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { useCart } from "@/lib/cart-store";
import type { LocalProvider, OrderKind } from "@/lib/server/commerce";

type Prices = { monthly_cents: number; institution_seat_monthly_cents: number; currency: string };
type Quote = { courses: { id: number; title: string; price: number }[]; totalCents: number };
const usd = (cents: number) => `$${(cents / 100).toFixed(2)}`;

export default function CommerceCheckout({ kind, prices, providers }: { kind: OrderKind; prices: Prices | null; providers: Record<LocalProvider, boolean> }) {
  const router = useRouter();
  const items = useCart(s => s.items);
  const clear = useCart(s => s.clear);
  const ids = useMemo(() => items.map(item => item.courseId), [items]);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [provider, setProvider] = useState<LocalProvider | null>(null);
  const [phone, setPhone] = useState("");
  const [institution, setInstitution] = useState("");
  const [seats, setSeats] = useState(1);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const requestKey = useRef<string | null>(null);

  useEffect(() => {
    if (kind !== "course" || !ids.length) { setQuote(null); return; }
    const controller = new AbortController();
    setQuote(null);
    fetch("/api/commerce/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ courseIds: ids }), signal: controller.signal })
      .then(async response => { const data = await response.json(); if (!response.ok) throw new Error(data.error); setQuote(data); })
      .catch(err => { if (!controller.signal.aborted) setError(err.message || "Could not load current prices."); });
    return () => controller.abort();
  }, [ids, kind]);

  const total = kind === "course" ? quote?.totalCents : kind === "all_access" ? prices?.monthly_cents : prices ? prices.institution_seat_monthly_cents * seats : undefined;
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!provider || busy || !total) return;
    setBusy(true); setError("");
    try {
      requestKey.current ??= crypto.randomUUID();
      const response = await fetch("/api/commerce/checkout", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, provider, courseIds: ids, phone, institutionName: institution, seats, expectedCents: total, requestKey: requestKey.current }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Checkout failed.");
      if (kind === "course") clear();
      router.push(`/billing?order=${encodeURIComponent(data.orderId)}${data.warning ? "&review=1" : ""}`);
    } catch (err) { setError(err instanceof Error ? err.message : "Checkout failed. Check billing before retrying."); }
    finally { setBusy(false); }
  }
  return <main className="mx-auto max-w-2xl px-5 py-8 text-[#172033]">
    <Link href={kind === "course" ? "/courses" : "/pricing"} className="inline-flex items-center gap-2 text-sm font-medium text-[#526f9a]"><ArrowLeft className="h-4 w-4" />Back</Link>
    <h1 className="mt-4 text-2xl font-semibold">Checkout</h1><p className="mt-1 text-sm text-[#65748b]">Review your purchase and select a local payment method.</p>
    <form onSubmit={submit} className="mt-5 space-y-5 rounded-lg border border-[#dbe3ef] bg-white p-5 shadow-sm">
      <section><h2 className="text-sm font-semibold">Order summary</h2>
        {kind === "course" ? quote ? <ul className="mt-3 space-y-2 text-sm">{quote.courses.map(c => <li key={c.id} className="flex justify-between gap-3"><span>{c.title}</span><span>{usd(c.price)}</span></li>)}</ul> : <p className="mt-2 text-sm text-[#65748b]">{ids.length ? "Loading current prices..." : "Your cart is empty. Browse courses to add one."}</p>
          : <p className="mt-2 text-sm text-[#65748b]">{kind === "all_access" ? "All-access, 30 days" : "Institution license, 30 days per seat"}</p>}
      </section>
      {kind === "institution" && <div className="grid gap-3 sm:grid-cols-[1fr_110px]">
        <label className="text-sm font-medium">Institution name<input required maxLength={160} value={institution} onChange={e => setInstitution(e.target.value)} className="mt-1 w-full rounded-md border border-[#cbd6e5] px-3 py-2" /></label>
        <label className="text-sm font-medium">Seats<input required type="number" min={1} max={1000} value={seats} onChange={e => setSeats(Number(e.target.value))} className="mt-1 w-full rounded-md border border-[#cbd6e5] px-3 py-2" /></label>
      </div>}
      <fieldset><legend className="text-sm font-semibold">Payment method</legend><div className="mt-2 grid gap-2 sm:grid-cols-2">{(["evc", "edahab"] as const).map(p => <button key={p} type="button" disabled={!providers[p]} aria-pressed={provider === p} onClick={() => setProvider(p)} className={`rounded-md border px-3 py-2 text-sm font-semibold disabled:opacity-45 ${provider === p ? "border-[#373dbb] bg-[#eef0ff] text-[#373dbb]" : "border-[#dbe3ef]"}`}>{p === "evc" ? "EVC Plus" : "eDahab"}{!providers[p] && " (unavailable)"}</button>)}</div></fieldset>
      {provider === "edahab" && <label className="block text-sm font-medium">eDahab phone number<input required pattern="[+]?[0-9]{9,15}" value={phone} onChange={e => setPhone(e.target.value)} placeholder="252..." className="mt-1 w-full rounded-md border border-[#cbd6e5] px-3 py-2" /><span className="mt-1 block text-xs font-normal text-[#65748b]">Approve the payment on your phone. Never enter your wallet PIN here.</span></label>}
      {provider === "evc" && <p className="rounded-md bg-[#f1f5fb] p-3 text-sm text-[#53627a]">After placing the order, transfer to the merchant number shown in billing and submit the transaction reference for verification.</p>}
      <div className="flex items-center justify-between border-t border-[#e0e7f1] pt-4"><span className="text-sm font-semibold">Total</span><span className="text-xl font-semibold">{total ? usd(total) : "Unavailable"}</span></div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button disabled={!provider || !total || !prices || busy} className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-md bg-[#373dbb] px-4 text-sm font-semibold text-white disabled:opacity-50"><ShieldCheck className="h-4 w-4" />{busy ? "Creating order..." : "Continue to payment"}</button>
    </form>
  </main>;
}
