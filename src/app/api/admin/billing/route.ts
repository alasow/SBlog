import { NextResponse } from "next/server";
import { auth } from "@/lib/auth-helper";
import { pool } from "@/lib/db";
import { CommerceError, getPrices, settleOrder, type CommerceOrder } from "@/lib/server/commerce";
import { commerceError, validOrderId } from "@/lib/server/commerce-http";

async function admin() {
  const session = await auth();
  return session?.user?.role === "admin" ? session : null;
}

export async function GET() {
  if (!await admin()) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  try {
    const [prices, courses, orders] = await Promise.all([
      getPrices(), pool.query("SELECT id, title, price, is_paid FROM courses ORDER BY title"),
      pool.query(`SELECT o.*, u.email FROM commerce_orders o JOIN users u ON u.id = o.user_id
        ORDER BY o.created_at DESC LIMIT 200`),
    ]);
    return NextResponse.json({ prices, courses: courses.rows, orders: orders.rows });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "42P01") {
      return NextResponse.json({ error: "Commerce tables are missing. Back up the database and apply docs/migrations/20261224_commerce.sql before using billing." }, { status: 503 });
    }
    return commerceError(error);
  }
}

export async function PATCH(request: Request) {
  const session = await admin();
  if (!session) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  try {
    const input = await request.json();
    const validCents = (value: unknown) => Number.isInteger(value) && Number(value) > 0 && Number(value) <= 100000000;
    if (input.action === "prices") {
      if (!validCents(input.monthlyCents) || !validCents(input.seatCents)) throw new CommerceError("Enter valid positive USD prices.");
      await pool.query(`WITH changed AS (UPDATE commerce_settings SET monthly_cents = $1, institution_seat_monthly_cents = $2 WHERE id = 1 RETURNING id)
        INSERT INTO commerce_events (actor_id, event_type, details) SELECT $3, 'prices_updated', $4::jsonb FROM changed`, [input.monthlyCents, input.seatCents, session.user.id, JSON.stringify({ monthlyCents: input.monthlyCents, seatCents: input.seatCents })]);
    } else if (input.action === "course") {
      if (!Number.isInteger(input.courseId) || !validCents(input.priceCents) || typeof input.isPaid !== "boolean") throw new CommerceError("Enter a valid course price.");
      const result = await pool.query(`WITH changed AS (UPDATE courses SET price = $2, is_paid = $3 WHERE id = $1 RETURNING id)
        INSERT INTO commerce_events (actor_id, event_type, details) SELECT $4, 'course_price_updated', $5::jsonb FROM changed`,
      [input.courseId, input.priceCents, input.isPaid, session.user.id, JSON.stringify({ courseId: input.courseId, priceCents: input.priceCents, isPaid: input.isPaid })]);
      if (!result.rowCount) throw new CommerceError("Course not found.", 404);
    } else if (input.action === "approve_evc" || input.action === "record_refund") {
      if (!validOrderId(input.orderId) || input.confirmed !== true) throw new CommerceError("Confirm the external transaction first.");
      const order = (await pool.query<CommerceOrder>("SELECT * FROM commerce_orders WHERE id = $1", [input.orderId])).rows[0];
      if (!order) throw new CommerceError("Order not found.", 404);
      if (input.action === "approve_evc") {
        if (order.provider !== "evc" || order.status !== "pending" || !order.submitted_reference) throw new CommerceError("A pending EVC transaction reference is required.");
        await settleOrder(order.id, order.submitted_reference, "evc", session.user.id);
      } else {
        const result = await pool.query(`WITH changed AS (UPDATE commerce_orders SET status = 'refunded' WHERE id = $1 AND status = 'paid' RETURNING id)
          INSERT INTO commerce_events (order_id, actor_id, event_type) SELECT id, $2, 'external_refund_recorded' FROM changed`, [order.id, session.user.id]);
        if (!result.rowCount) throw new CommerceError("Only paid orders can be marked refunded.");
      }
    } else throw new CommerceError("Unsupported billing action.");
    return NextResponse.json({ ok: true });
  } catch (error) { return commerceError(error); }
}
