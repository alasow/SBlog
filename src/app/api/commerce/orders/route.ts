import { NextResponse } from "next/server";
import { auth } from "@/lib/auth-helper";
import { pool } from "@/lib/db";
import { availableProviders, checkEdahab, CommerceError, type CommerceOrder } from "@/lib/server/commerce";
import { commerceError, validOrderId } from "@/lib/server/commerce-http";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  try {
    const orders = await pool.query<CommerceOrder>("SELECT * FROM commerce_orders WHERE user_id = $1 ORDER BY created_at DESC LIMIT 100", [session.user.id]);
    const seats = await pool.query<{ order_id: string; email: string }>(`SELECT g.order_id, u.email FROM commerce_grants g
      JOIN commerce_orders o ON o.id = g.order_id JOIN users u ON u.id = g.user_id
      WHERE o.user_id = $1 AND o.kind = 'institution'`, [session.user.id]);
    return NextResponse.json({ orders: orders.rows, seats: seats.rows, providers: availableProviders(), evcMerchant: availableProviders().evc ? process.env.EVC_MERCHANT_NUMBER : null });
  } catch (error) { return commerceError(error); }
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  try {
    const { orderId, action, reference } = await request.json();
    if (!validOrderId(orderId)) throw new CommerceError("Invalid order.");
    const order = (await pool.query<CommerceOrder>("SELECT * FROM commerce_orders WHERE id = $1 AND user_id = $2", [orderId, session.user.id])).rows[0];
    if (!order) throw new CommerceError("Order not found.", 404);
    if (action === "check" && order.provider === "edahab") await checkEdahab(order);
    else if (action === "reference" && order.provider === "evc" && order.status === "pending") {
      const ref = String(reference ?? "").trim();
      if (ref.length < 4 || ref.length > 100) throw new CommerceError("Enter the merchant transaction reference.");
      await pool.query("UPDATE commerce_orders SET submitted_reference = $2 WHERE id = $1 AND status = 'pending'", [orderId, ref]);
    } else throw new CommerceError("Unsupported action.");
    return NextResponse.json({ ok: true });
  } catch (error) { return commerceError(error); }
}
