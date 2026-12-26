import type { PoolClient } from "pg";
import { pool } from "@/lib/db";
import { CommerceError } from "@/payments/providers";
import { evcGateway } from "@/payments/evc";
import { edahabGateway } from "@/payments/edahab";
export { CommerceError } from "@/payments/providers";

export type OrderKind = "course" | "all_access" | "institution";
export type LocalProvider = "evc" | "edahab";
export type CommerceOrder = {
  id: string; user_id: string; kind: OrderKind; institution_name: string | null;
  seats: number; amount_cents: number; currency: string; provider: LocalProvider;
  status: "pending" | "paid" | "failed" | "refunded"; provider_reference: string | null;
  submitted_reference: string | null; created_at: Date; access_until: Date | null;
};

export async function getPrices() {
  const result = await pool.query<{ monthly_cents: number; institution_seat_monthly_cents: number; currency: string }>(
    "SELECT monthly_cents, institution_seat_monthly_cents, currency FROM commerce_settings WHERE id = 1"
  );
  if (!result.rows[0]) throw new CommerceError("Billing prices are not configured.", 503);
  return result.rows[0];
}

export function availableProviders() {
  return {
    evc: evcGateway.configured(),
    edahab: edahabGateway.configured(),
  };
}

export async function createOrder(userId: string, input: { kind: OrderKind; courseIds?: unknown; seats?: unknown; institutionName?: unknown; provider: LocalProvider; requestKey: string; expectedCents: number }) {
  if (!["course", "all_access", "institution"].includes(input.kind)) throw new CommerceError("Invalid purchase type.");
  if (!["evc", "edahab"].includes(input.provider) || !availableProviders()[input.provider]) throw new CommerceError("This payment method is not configured.", 503);
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const settings = await client.query<{ monthly_cents: number; institution_seat_monthly_cents: number; currency: string }>("SELECT * FROM commerce_settings WHERE id = 1");
    const prices = settings.rows[0];
    if (!prices) throw new CommerceError("Billing prices are not configured.", 503);
    let amount = prices.monthly_cents;
    let seats = 1;
    let institutionName: string | null = null;
    let courses: { id: number; price: number; is_paid: boolean }[] = [];
    if (input.kind === "course") {
      const ids = Array.isArray(input.courseIds) ? [...new Set(input.courseIds.map(Number))] : [];
      if (!ids.length || ids.length > 50 || ids.some(id => !Number.isSafeInteger(id) || id < 1)) throw new CommerceError("Select valid courses.");
      courses = (await client.query("SELECT id, price, is_paid FROM courses WHERE id = ANY($1::int[]) FOR SHARE", [ids])).rows;
      if (courses.length !== ids.length || courses.some(c => !c.is_paid || c.price < 1)) throw new CommerceError("A selected course is not available for purchase.");
      amount = courses.reduce((sum, course) => sum + course.price, 0);
    } else if (input.kind === "institution") {
      seats = Number(input.seats);
      institutionName = String(input.institutionName ?? "").trim();
      if (!Number.isInteger(seats) || seats < 1 || seats > 1000 || institutionName.length < 2 || institutionName.length > 160) throw new CommerceError("Enter an institution name and 1-1000 seats.");
      amount = prices.institution_seat_monthly_cents * seats;
    }
    if (!Number.isSafeInteger(amount) || amount < 1 || amount > 2147483647) throw new CommerceError("Invalid order amount.");
    if (amount !== input.expectedCents) throw new CommerceError("The price changed. Refresh checkout to review the new total.", 409);
    const inserted = await client.query<CommerceOrder>(
      `INSERT INTO commerce_orders (user_id, kind, institution_name, seats, amount_cents, currency, provider, request_key)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (user_id, request_key) DO NOTHING RETURNING *`,
      [userId, input.kind, institutionName, seats, amount, prices.currency, input.provider, input.requestKey]
    );
    if (!inserted.rows[0]) {
      const existing = (await client.query<CommerceOrder>("SELECT * FROM commerce_orders WHERE user_id = $1 AND request_key = $2", [userId, input.requestKey])).rows[0];
      await client.query("COMMIT");
      return { order: existing, created: false };
    }
    const order = inserted.rows[0];
    for (const course of courses) await client.query("INSERT INTO commerce_order_courses (order_id, course_id, price_cents) VALUES ($1,$2,$3)", [order.id, course.id, course.price]);
    await client.query("COMMIT");
    return { order, created: true };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally { client.release(); }
}

// Serialize settlement and grant creation so retries cannot duplicate access.
export async function settleOrder(id: string, reference: string, provider: LocalProvider, actorId?: string) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const order = (await client.query<CommerceOrder>("SELECT * FROM commerce_orders WHERE id = $1 FOR UPDATE", [id])).rows[0];
    if (!order || order.provider !== provider) throw new CommerceError("Order not found.", 404);
    if (order.status === "paid") { await client.query("COMMIT"); return; }
    if (order.status !== "pending") throw new CommerceError("Order cannot be settled.");
    if (order.provider_reference && order.provider_reference !== reference) throw new CommerceError("Payment reference does not match.");
    // Lock the buyer before extending a monthly term across concurrent orders.
    await client.query("SELECT id FROM users WHERE id = $1 FOR UPDATE", [order.user_id]);
    if (order.kind === "course") {
      await client.query(`INSERT INTO commerce_grants (order_id, user_id, course_id)
        SELECT order_id, $2, course_id FROM commerce_order_courses WHERE order_id = $1`, [id, order.user_id]);
    } else {
      const start = order.kind === "all_access" ? (await client.query<{ start_at: Date }>(`
        SELECT GREATEST(NOW(), COALESCE(MAX(g.expires_at), NOW())) AS start_at
        FROM commerce_grants g JOIN commerce_orders o ON o.id = g.order_id
        WHERE g.user_id = $1 AND o.kind = 'all_access' AND o.status = 'paid'`, [order.user_id])).rows[0].start_at : new Date();
      const until = new Date(start.getTime() + 30 * 86400000);
      await client.query("UPDATE commerce_orders SET access_until = $2 WHERE id = $1", [id, until]);
      if (order.kind === "all_access") await client.query("INSERT INTO commerce_grants (order_id, user_id, starts_at, expires_at) VALUES ($1,$2,$3,$4)", [id, order.user_id, start, until]);
    }
    await client.query("UPDATE commerce_orders SET status = 'paid', provider_reference = $2, paid_at = NOW() WHERE id = $1", [id, reference]);
    await client.query("INSERT INTO commerce_events (order_id, actor_id, event_type, details) VALUES ($1,$2,'settled',$3::jsonb)", [id, actorId ?? null, JSON.stringify({ provider })]);
    await client.query("COMMIT");
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); }
}

export async function issueEdahab(order: CommerceOrder, phone: string) {
  if (!edahabGateway.issue) throw new CommerceError("eDahab is unavailable.", 503);
  const result = await edahabGateway.issue({ amountCents: order.amount_cents, currency: order.currency, phone });
  await pool.query("UPDATE commerce_orders SET provider_reference = $2 WHERE id = $1 AND provider_reference IS NULL", [order.id, result.reference]);
  if (result.paid) await settleOrder(order.id, result.reference, "edahab");
}

export async function checkEdahab(order: CommerceOrder) {
  if (order.status !== "pending" || !order.provider_reference) return;
  if (edahabGateway.check && await edahabGateway.check(order.provider_reference)) await settleOrder(order.id, order.provider_reference, "edahab");
}

export async function assignSeat(orderId: string, ownerId: string, email: string) {
  const client: PoolClient = await pool.connect();
  try {
    await client.query("BEGIN");
    const order = (await client.query<CommerceOrder>("SELECT * FROM commerce_orders WHERE id = $1 AND user_id = $2 FOR UPDATE", [orderId, ownerId])).rows[0];
    if (!order || order.kind !== "institution" || order.status !== "paid" || !order.access_until || new Date(order.access_until) <= new Date()) throw new CommerceError("Active institution license not found.", 404);
    const user = (await client.query<{ id: string }>("SELECT id FROM users WHERE lower(email) = lower($1)", [email])).rows[0];
    if (!user) throw new CommerceError("No registered user has that email.", 404);
    const existing = await client.query("SELECT 1 FROM commerce_grants WHERE order_id = $1 AND user_id = $2", [orderId, user.id]);
    if (existing.rowCount) throw new CommerceError("This user already has a seat.");
    const count = (await client.query<{ count: number }>("SELECT COUNT(*)::int AS count FROM commerce_grants WHERE order_id = $1", [orderId])).rows[0].count;
    if (count >= order.seats) throw new CommerceError("All seats are assigned.");
    await client.query("INSERT INTO commerce_grants (order_id, user_id, expires_at) VALUES ($1,$2,$3)", [orderId, user.id, order.access_until]);
    await client.query("INSERT INTO commerce_events (order_id, actor_id, event_type, details) VALUES ($1,$2,'seat_assigned',$3::jsonb)", [orderId, ownerId, JSON.stringify({ userId: user.id })]);
    await client.query("COMMIT");
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); }
}
