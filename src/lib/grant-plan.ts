import { pool } from "@/lib/db";

export async function grantPlanToUser({
  userId,
  planCode,
}: {
  userId: string;
  planCode: string;
}) {
  const plan = await pool.query<{
    id: number;
    duration_days: number | null;
  }>(`SELECT id, duration_days FROM plans WHERE code = $1`, [planCode]);

  const selectedPlan = plan.rows[0];
  if (!selectedPlan) {
    return { ok: false, message: "Plan not found" };
  }

  const permissions = await pool.query<{ permission_id: number }>(
    `
    SELECT permission_id
    FROM plan_permissions
    WHERE plan_id = $1
    `,
    [selectedPlan.id]
  );

  for (const permission of permissions.rows) {
    await pool.query(
      `
      INSERT INTO user_permissions (user_id, permission_id, expires_at)
      VALUES (
        $1,
        $2,
        CASE
          WHEN $3::integer IS NULL THEN NULL
          ELSE NOW() + ($3::integer * INTERVAL '1 day')
        END
      )
      ON CONFLICT (user_id, permission_id)
      DO UPDATE SET expires_at = EXCLUDED.expires_at
      `,
      [userId, permission.permission_id, selectedPlan.duration_days]
    );
  }

  return { ok: true, granted: permissions.rows.length };
}
