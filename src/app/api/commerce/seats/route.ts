import { NextResponse } from "next/server";
import { auth } from "@/lib/auth-helper";
import { pool } from "@/lib/db";
import { assignSeat, CommerceError } from "@/lib/server/commerce";
import { commerceError, validOrderId } from "@/lib/server/commerce-http";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  try {
    const { orderId, email } = await request.json();
    if (!validOrderId(orderId) || typeof email !== "string" || email.length > 254) throw new CommerceError("Invalid seat request.");
    await assignSeat(orderId, session.user.id, email.trim());
    return NextResponse.json({ ok: true });
  } catch (error) { return commerceError(error); }
}

export async function DELETE(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  try {
    const { orderId, email } = await request.json();
    if (!validOrderId(orderId) || typeof email !== "string") throw new CommerceError("Invalid seat request.");
    const result = await pool.query(`WITH removed AS (DELETE FROM commerce_grants g USING commerce_orders o, users u
      WHERE g.order_id = o.id AND g.user_id = u.id AND o.id = $1 AND o.user_id = $2
        AND o.kind = 'institution' AND lower(u.email) = lower($3) RETURNING g.order_id, g.user_id)
      INSERT INTO commerce_events (order_id, actor_id, event_type, details)
      SELECT order_id, $2, 'seat_removed', jsonb_build_object('userId', user_id) FROM removed`, [orderId, session.user.id, email.trim()]);
    if (!result.rowCount) throw new CommerceError("Seat not found.", 404);
    return NextResponse.json({ ok: true });
  } catch (error) { return commerceError(error); }
}
