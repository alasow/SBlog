"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { CommerceOrder } from "@/lib/server/commerce";

type Data = { orders: CommerceOrder[]; seats: { order_id: string; email: string }[]; evcMerchant: string | null };
const button = "rounded-md border border-[#cbd6e5] bg-white px-3 py-2 text-xs font-semibold text-[#373dbb] hover:bg-[#eef0ff] disabled:opacity-50";
const input = "min-w-0 rounded-md border border-[#cbd6e5] px-3 py-2 text-sm";

export default function BillingHistory({ highlighted, review }: { highlighted?: string; review: boolean }) {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const load = useCallback(async () => {
    const response = await fetch("/api/commerce/orders", { cache: "no-store" });
    const body = await response.json();
    if (!response.ok) throw new Error(body.error || "Could not load billing.");
    setData(body);
  }, []);
  useEffect(() => { void load().catch(e => setError(e.message)); }, [load]);
  async function action(url: string, method: string, body: object) {
    setBusy(true); setError("");
    try {
      const response = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Request failed.");
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Request failed."); }
    finally { setBusy(false); }
  }
  return <main className="mx-auto max-w-4xl px-5 py-8 text-[#172033]">
    <Link href="/pricing" className="text-sm font-medium text-[#373dbb]">Back to pricing</Link>
    <h1 className="mt-3 text-2xl font-semibold">Billing and licenses</h1><p className="mt-1 text-sm text-[#65748b]">Track payments, renew access and manage institution seats.</p>
    {review && <p className="mt-4 rounded-md bg-amber-50 p-3 text-sm text-amber-900">The eDahab invoice needs review. Do not pay again until support confirms its status.</p>}
    {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
    {!data ? <p className="mt-5 text-sm text-[#65748b]">Loading billing history...</p> : data.orders.length === 0 ? <p className="mt-5 rounded-lg border bg-white p-5 text-sm text-[#65748b]">No orders yet.</p> : <div className="mt-5 space-y-3">{data.orders.map(order => <section key={order.id} className={`rounded-lg border bg-white p-4 ${highlighted === order.id ? "border-[#777de2]" : "border-[#dbe3ef]"}`}>
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-semibold">{order.kind === "course" ? "Course purchase" : order.kind === "all_access" ? "All-access monthly" : order.institution_name}</h2><p className="mt-1 text-xs text-[#65748b]">{new Date(order.created_at).toLocaleDateString()} · {order.provider === "evc" ? "EVC Plus" : "eDahab"} · {order.id}</p></div><div className="text-right"><p className="font-semibold">${(order.amount_cents / 100).toFixed(2)}</p><span className="text-xs font-medium capitalize text-[#526f9a]">{order.status}</span></div></div>
      {order.access_until && <p className="mt-2 text-xs text-[#65748b]">Access through {new Date(order.access_until).toLocaleDateString()}</p>}
      {(order.status === "paid" || order.status === "refunded") && <div className="mt-3 flex flex-wrap gap-2"><Link href={`/billing/receipt/${order.id}`} className={button}>View receipt</Link>
        {order.status === "paid" && order.kind !== "course" && <Link href={`/checkout?kind=${order.kind}`} className={button}>Renew access</Link>}</div>}
      {order.status === "pending" && order.provider === "evc" && <div className="mt-3 space-y-2 border-t border-[#e7edf4] pt-3"><p className="text-sm">Transfer exactly ${(order.amount_cents / 100).toFixed(2)} to EVC merchant <strong>{data.evcMerchant || "not configured"}</strong>, then submit the transaction reference. Access follows merchant verification.</p>
        {order.submitted_reference && <p className="text-xs text-[#65748b]">Submitted: {order.submitted_reference} (awaiting review)</p>}
        <form onSubmit={e => { e.preventDefault(); void action("/api/commerce/orders", "POST", { orderId: order.id, action: "reference", reference: values[order.id] }); }} className="flex flex-wrap gap-2"><input required minLength={4} maxLength={100} placeholder="Transaction reference" value={values[order.id] || ""} onChange={e => setValues({ ...values, [order.id]: e.target.value })} className={input} /><button disabled={busy} className={button}>Submit reference</button></form></div>}
      {order.status === "pending" && order.provider === "edahab" && <button type="button" disabled={busy} onClick={() => void action("/api/commerce/orders", "POST", { orderId: order.id, action: "check" })} className={`mt-3 ${button}`}>Check eDahab status</button>}
      {order.kind === "institution" && order.status === "paid" && order.access_until && new Date(order.access_until) > new Date() && <div className="mt-3 border-t border-[#e7edf4] pt-3"><p className="text-sm font-semibold">Seats: {data.seats.filter(s => s.order_id === order.id).length} / {order.seats}</p>
        {data.seats.filter(s => s.order_id === order.id).map(s => <div key={s.email} className="mt-2 flex items-center justify-between text-sm"><span>{s.email}</span><button disabled={busy} type="button" className={button} onClick={() => void action("/api/commerce/seats", "DELETE", { orderId: order.id, email: s.email })}>Remove</button></div>)}
        <form onSubmit={e => { e.preventDefault(); void action("/api/commerce/seats", "POST", { orderId: order.id, email: values[order.id] }); }} className="mt-2 flex flex-wrap gap-2"><input type="email" required placeholder="Registered learner email" value={values[order.id] || ""} onChange={e => setValues({ ...values, [order.id]: e.target.value })} className={input} /><button disabled={busy} className={button}>Assign seat</button></form></div>}
    </section>)}</div>}
  </main>;
}
