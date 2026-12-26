"use client";

import { useCallback, useEffect, useState } from "react";
import { CreditCard, RefreshCw } from "lucide-react";
import type { CommerceOrder } from "@/lib/server/commerce";

type Course = { id: number; title: string; price: number; is_paid: boolean };
type Data = { prices: { monthly_cents: number; institution_seat_monthly_cents: number }; courses: Course[]; orders: (CommerceOrder & { email: string })[] };
const field = "mt-1 w-full rounded-md border border-[#cbd6e5] bg-white px-3 py-2 text-sm";
const button = "rounded-md bg-[#373dbb] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2e34a4] disabled:opacity-50";
function cents(value: string) { return Math.round(Number(value) * 100); }

export default function AdminBillingWorkspace() {
  const [data, setData] = useState<Data | null>(null);
  const [monthly, setMonthly] = useState("");
  const [seat, setSeat] = useState("");
  const [courseId, setCourseId] = useState(0);
  const [coursePrice, setCoursePrice] = useState("");
  const [paid, setPaid] = useState(true);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const load = useCallback(async () => {
    setLoading(true); setLoadError("");
    try {
      const response = await fetch("/api/admin/billing", { cache: "no-store", signal: AbortSignal.timeout(20000) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Billing unavailable.");
      if (!body.prices || !Array.isArray(body.courses) || !Array.isArray(body.orders)) throw new Error("Invalid billing response.");
      setData(body); setMonthly((body.prices.monthly_cents / 100).toFixed(2)); setSeat((body.prices.institution_seat_monthly_cents / 100).toFixed(2));
    } catch (error) {
      const message = error instanceof Error && error.name !== "TimeoutError" ? error.message : "Billing request timed out. Please retry.";
      setLoadError(message);
      throw new Error(message);
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { void load().catch(() => undefined); }, [load]);
  async function save(body: object) {
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/admin/billing", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Save failed.");
      await load(); setMessage("Changes saved.");
    } catch (e) { setMessage(e instanceof Error ? e.message : "Save failed."); }
    finally { setBusy(false); }
  }
  function selectCourse(id: number) {
    const course = data?.courses.find(c => c.id === id);
    setCourseId(id); setCoursePrice(course ? (course.price / 100).toFixed(2) : ""); setPaid(course?.is_paid ?? true);
  }
  return <div className="mx-auto max-w-6xl px-5 py-6 text-[#172033] sm:px-8">
    <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-md bg-[#eef0ff] text-[#373dbb]"><CreditCard className="h-5 w-5" /></span><div><h1 className="text-2xl font-semibold">Billing and pricing</h1><p className="text-sm text-[#65748b]">Configure prices and reconcile local payments.</p></div></div>
    {message && <p role="status" className="mt-4 rounded-md border border-[#dbe3ef] bg-white p-3 text-sm">{message}</p>}
    {loadError && <div role="alert" className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><p className="font-semibold">Could not load billing settings</p><p className="mt-1">{loadError}</p><button type="button" onClick={() => void load().catch(() => undefined)} className="mt-3 inline-flex items-center gap-2 rounded-md border border-amber-300 bg-white px-3 py-2 font-semibold"><RefreshCw className="h-4 w-4" />Retry</button></div>}
    {!data ? loading && !loadError ? <p role="status" className="mt-5 text-sm text-[#65748b]">Loading billing settings...</p> : null : <>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <form onSubmit={e => { e.preventDefault(); void save({ action: "prices", monthlyCents: cents(monthly), seatCents: cents(seat) }); }} className="rounded-lg border border-[#dbe3ef] bg-white p-5">
          <h2 className="font-semibold">Subscription prices</h2><p className="mt-1 text-xs text-[#65748b]">USD, renewable 30-day terms.</p>
          <label className="mt-3 block text-sm font-medium">All-access price<input type="number" min="0.01" step="0.01" required value={monthly} onChange={e => setMonthly(e.target.value)} className={field} /></label>
          <label className="mt-3 block text-sm font-medium">Institution price per seat<input type="number" min="0.01" step="0.01" required value={seat} onChange={e => setSeat(e.target.value)} className={field} /></label>
          <button disabled={busy} className={`mt-4 ${button}`}>Save prices</button>
        </form>
        <form onSubmit={e => { e.preventDefault(); void save({ action: "course", courseId, priceCents: cents(coursePrice), isPaid: paid }); }} className="rounded-lg border border-[#dbe3ef] bg-white p-5">
          <h2 className="font-semibold">Course purchase price</h2>
          <label className="mt-3 block text-sm font-medium">Course<select required value={courseId} onChange={e => selectCourse(Number(e.target.value))} className={field}><option value={0} disabled>Select a course</option>{data.courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
          <label className="mt-3 block text-sm font-medium">Price in USD<input type="number" min="0.01" step="0.01" required value={coursePrice} onChange={e => setCoursePrice(e.target.value)} className={field} /></label>
          <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={paid} onChange={e => setPaid(e.target.checked)} />Paid course</label>
          <button disabled={busy || !courseId} className={`mt-4 ${button}`}>Save course</button>
        </form>
      </div>
      <section className="mt-5 rounded-lg border border-[#dbe3ef] bg-white p-5"><h2 className="font-semibold">Recent orders</h2><p className="mt-1 text-xs text-[#65748b]">Verify EVC receipts in the merchant account before approving. Refunds must be completed with the provider first.</p>
        <div className="mt-3 divide-y divide-[#e3e9f1]">{data.orders.length === 0 && <p className="py-4 text-sm text-[#65748b]">No orders yet.</p>}{data.orders.map(order => <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"><div><p className="font-medium">{order.email} · {order.kind.replace("_", " ")}</p><p className="mt-1 break-all text-xs text-[#65748b]">{order.id} · {order.provider} · {order.status} · ${(order.amount_cents / 100).toFixed(2)}</p>{order.submitted_reference && <p className="text-xs text-[#526f9a]">Reference: {order.submitted_reference}</p>}</div>
          {order.status === "pending" && order.provider === "evc" && order.submitted_reference && <button disabled={busy} className={button} onClick={() => { if (window.confirm("Have you verified the payer, reference and exact amount in the EVC merchant account?")) void save({ action: "approve_evc", orderId: order.id, confirmed: true }); }}>Approve verified payment</button>}
          {order.status === "paid" && <button disabled={busy} className="rounded-md border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700" onClick={() => { if (window.confirm("Has the refund already been completed with the provider? This revokes access.")) void save({ action: "record_refund", orderId: order.id, confirmed: true }); }}>Record external refund</button>}
        </div>)}</div>
      </section>
    </>}
  </div>;
}
