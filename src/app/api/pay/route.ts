import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { auth } from "@/lib/auth-helper";
import { ensureCourseAccessSchema } from "@/lib/course-access";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { items, total, payment_method } = await req.json();
  if (!Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
  }

  await ensureCourseAccessSchema();

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const order = await client.query<{ id: string }>(
      `
      INSERT INTO orders (user_id, total_amount, payment_method, status)
      VALUES ($1, $2, $3, 'paid')
      RETURNING id
      `,
      [session.user.id, total, payment_method]
    );

    for (const item of items) {
      await client.query(
        `
        INSERT INTO order_items (order_id, course_id, price)
        VALUES ($1, $2, $3)
        `,
        [order.rows[0].id, item.courseId, item.price]
      );

      await client.query(
        `
        INSERT INTO course_enrollments (user_id, course_id, source)
        VALUES ($1, $2, 'purchase')
        ON CONFLICT (user_id, course_id) DO NOTHING
        `,
        [session.user.id, item.courseId]
      );
    }

    await client.query("COMMIT");
    return NextResponse.json({ success: true, orderId: order.rows[0].id });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Payment failed", error);
    return NextResponse.json({ error: "Payment failed" }, { status: 500 });
  } finally {
    client.release();
  }
}
