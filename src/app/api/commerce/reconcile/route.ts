import { timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { checkEdahab, type CommerceOrder } from "@/lib/server/commerce";
import { commerceError } from "@/lib/server/commerce-http";

// Call from a trusted scheduler. One invoice per call respects the provider rate limit.
export async function POST(request: Request) {
  const secret = process.env.COMMERCE_RECONCILE_SECRET;
  const supplied = request.headers.get("authorization")?.replace(/^Bearer /, "") ?? "";
  const expectedBytes = Buffer.from(secret ?? "");
  const suppliedBytes = Buffer.from(supplied);
  if (!secret || expectedBytes.length !== suppliedBytes.length || !timingSafeEqual(expectedBytes, suppliedBytes)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const order = (await pool.query<CommerceOrder>(`UPDATE commerce_orders SET last_check_at = NOW()
      WHERE id = (SELECT id FROM commerce_orders WHERE provider = 'edahab' AND status = 'pending'
        AND provider_reference IS NOT NULL AND (last_check_at IS NULL OR last_check_at < NOW() - INTERVAL '30 seconds')
        ORDER BY last_check_at NULLS FIRST, created_at FOR UPDATE SKIP LOCKED LIMIT 1) RETURNING *`)).rows[0];
    if (!order) return NextResponse.json({ checked: 0 });
    await checkEdahab(order);
    return NextResponse.json({ checked: 1 });
  } catch (error) { return commerceError(error); }
}
