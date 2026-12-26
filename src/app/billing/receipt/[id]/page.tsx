import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth-helper";
import { pool } from "@/lib/db";
import type { CommerceOrder } from "@/lib/server/commerce";
import { validOrderId } from "@/lib/server/commerce-http";

export const dynamic = "force-dynamic";
export default async function ReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const { id } = await params;
  if (!validOrderId(id)) notFound();
  const order = (await pool.query<CommerceOrder & { paid_at: Date; email: string }>(`SELECT o.*, u.email FROM commerce_orders o
    JOIN users u ON u.id = o.user_id WHERE o.id = $1 AND o.user_id = $2 AND o.status IN ('paid', 'refunded')`, [id, session.user.id])).rows[0];
  if (!order) notFound();
  const courses = (await pool.query<{ title: string; price_cents: number }>(`SELECT c.title, l.price_cents FROM commerce_order_courses l
    JOIN courses c ON c.id = l.course_id WHERE l.order_id = $1 ORDER BY c.title`, [id])).rows;
  return <main className="mx-auto max-w-2xl px-5 py-8 text-[#172033]">
    <Link href="/billing" className="text-sm font-medium text-[#373dbb]">Back to billing</Link>
    <article className="mt-4 rounded-lg border border-[#dbe3ef] bg-white p-6">
      <p className="text-xs font-semibold uppercase text-[#526f9a]">Sarmad receipt</p><h1 className="mt-2 text-2xl font-semibold">Payment receipt</h1>
      <dl className="mt-4 space-y-2 text-sm"><div className="flex justify-between gap-4"><dt>Receipt</dt><dd className="break-all text-right">{order.id}</dd></div>
        <div className="flex justify-between gap-4"><dt>Customer</dt><dd>{order.email}</dd></div>
        <div className="flex justify-between gap-4"><dt>Date</dt><dd>{new Date(order.paid_at).toLocaleDateString()}</dd></div>
        <div className="flex justify-between gap-4"><dt>Payment</dt><dd className="capitalize">{order.provider} / {order.status}</dd></div></dl>
      <div className="mt-5 space-y-2 border-t border-[#dbe3ef] pt-4 text-sm">{order.kind === "course" ? courses.map(c => <div key={c.title} className="flex justify-between"><span>{c.title}</span><span>${(c.price_cents / 100).toFixed(2)}</span></div>) : <p>{order.kind === "all_access" ? "All-access, 30 days" : `${order.institution_name} · ${order.seats} seats, 30 days`}</p>}</div>
      <p className="mt-4 border-t border-[#dbe3ef] pt-4 text-lg font-semibold">Total: ${(order.amount_cents / 100).toFixed(2)} {order.currency}</p>
    </article>
  </main>;
}
