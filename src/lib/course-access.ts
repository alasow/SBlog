import type { Session } from "next-auth";
import { pool } from "@/lib/db";

declare global {
  var courseAccessSchemaPromise: Promise<void> | undefined;
}

export type CourseAccessRow = {
  id: number;
  slug: string;
  title: string;
  description: string | null;
  price: number;
  is_paid: boolean;
  created_at?: Date;
  enrolled: boolean;
  purchased: boolean;
  plan_unlocked: boolean;
  can_enroll: boolean;
  access_label: string;
};

export function ensureCourseAccessSchema() {
  global.courseAccessSchemaPromise ??= pool.query(`
    CREATE TABLE IF NOT EXISTS course_enrollments (
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      source TEXT NOT NULL DEFAULT 'manual',
      enrolled_at TIMESTAMP DEFAULT now(),
      PRIMARY KEY (user_id, course_id)
    )
  `).then(() => undefined).catch((error) => {
    global.courseAccessSchemaPromise = undefined;
    throw error;
  });
  return global.courseAccessSchemaPromise;
}

export async function userHasPaidCoursePlan(userId?: string) {
  if (!userId) return false;

  const commerce = await hasCommerceSchema();

  const res = await pool.query<{ has_access: boolean }>(
    `
    SELECT EXISTS (
      SELECT 1
      FROM user_permissions up
      JOIN permissions p ON p.id = up.permission_id
      WHERE up.user_id = $1
        AND p.code = 'lesson.view.paid'
        AND (up.expires_at IS NULL OR up.expires_at > NOW())
    ) ${commerce ? `OR EXISTS (
      SELECT 1 FROM commerce_grants g JOIN commerce_orders o ON o.id = g.order_id
      WHERE g.user_id = $1 AND g.course_id IS NULL AND o.status = 'paid'
        AND g.starts_at <= NOW() AND (g.expires_at IS NULL OR g.expires_at > NOW())
    )` : ""} AS has_access
    `,
    [userId]
  );

  return res.rows[0]?.has_access === true;
}

async function hasCommerceSchema() {
  const result = await pool.query<{ available: boolean }>("SELECT to_regclass('public.commerce_grants') IS NOT NULL AS available");
  return result.rows[0]?.available === true;
}

function purchasedExpression(commerce: boolean) {
  return `(EXISTS (
    SELECT 1 FROM orders o JOIN order_items oi ON oi.order_id = o.id
    WHERE o.user_id = $1 AND o.status = 'paid' AND oi.course_id = c.id
  ) ${commerce ? `OR EXISTS (
    SELECT 1 FROM commerce_grants g JOIN commerce_orders o ON o.id = g.order_id
    WHERE g.user_id = $1 AND g.course_id = c.id AND o.status = 'paid'
      AND g.starts_at <= NOW() AND (g.expires_at IS NULL OR g.expires_at > NOW())
  )` : ""})`;
}

export async function getCourseCatalog(session: Session | null) {
  await ensureCourseAccessSchema();

  const userId = session?.user?.id ?? null;
  const commerce = await hasCommerceSchema();
  const hasPaidPlan = await userHasPaidCoursePlan(userId ?? undefined);
  const purchased = purchasedExpression(commerce);

  const res = await pool.query<CourseAccessRow>(
    `
    WITH access AS (
      SELECT $2::boolean AS has_paid_plan
    )
    SELECT
      c.id,
      c.slug,
      c.title,
      c.description,
      c.price,
      c.is_paid,
      c.created_at,
      (ce.user_id IS NOT NULL) AS enrolled,
      ${purchased} AS purchased,
      (access.has_paid_plan AND c.is_paid = true) AS plan_unlocked,
      (
        c.is_paid = false
        OR (access.has_paid_plan AND c.is_paid = true)
        OR ${purchased}
      ) AS can_enroll,
      CASE
        WHEN ce.user_id IS NOT NULL THEN 'Enrolled'
        WHEN c.is_paid = false THEN 'Free'
        WHEN access.has_paid_plan THEN 'Included in plan'
        WHEN ${purchased} THEN 'Purchased'
        ELSE 'Paid'
      END AS access_label
    FROM courses c
    CROSS JOIN access
    LEFT JOIN course_enrollments ce
      ON ce.course_id = c.id
     AND ce.user_id = $1
     AND (ce.source <> 'plan_or_purchase' OR access.has_paid_plan OR ${purchased})
    ORDER BY c.is_paid ASC, c.created_at DESC
    `,
    [userId, hasPaidPlan]
  );

  return res.rows;
}

export async function getEnrolledCourses(session: Session | null) {
  if (!session?.user?.id) return [];

  const courses = await getCourseCatalog(session);
  return courses.filter(
    (course) => course.enrolled || course.purchased || course.plan_unlocked
  );
}

export async function enrollCourse(userId: string, courseId: number) {
  await ensureCourseAccessSchema();

  const hasPaidPlan = await userHasPaidCoursePlan(userId);
  const purchased = purchasedExpression(await hasCommerceSchema());
  const course = await pool.query<{
    id: number;
    is_paid: boolean;
    purchased: boolean;
  }>(
    `
    SELECT
      c.id,
      c.is_paid,
      ${purchased} AS purchased
    FROM courses c
    WHERE c.id = $2
    `,
    [userId, courseId]
  );

  const row = course.rows[0];
  if (!row) {
    return { ok: false, status: 404, message: "Course not found" };
  }

  const canEnroll = !row.is_paid || hasPaidPlan || row.purchased;
  if (!canEnroll) {
    return { ok: false, status: 403, message: "Upgrade your plan to enroll" };
  }

  await pool.query(
    `
    INSERT INTO course_enrollments (user_id, course_id, source)
    VALUES ($1, $2, $3)
    ON CONFLICT (user_id, course_id) DO NOTHING
    `,
    [userId, courseId, row.is_paid ? "plan_or_purchase" : "free"]
  );

  return { ok: true, status: 200, message: "Course enrolled" };
}
