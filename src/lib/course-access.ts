import type { Session } from "next-auth";
import { pool } from "@/lib/db";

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

export async function ensureCourseAccessSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS course_enrollments (
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      source TEXT NOT NULL DEFAULT 'manual',
      enrolled_at TIMESTAMP DEFAULT now(),
      PRIMARY KEY (user_id, course_id)
    )
  `);
}

export async function userHasPaidCoursePlan(userId?: string) {
  if (!userId) return false;

  const res = await pool.query<{ has_access: boolean }>(
    `
    SELECT EXISTS (
      SELECT 1
      FROM user_permissions up
      JOIN permissions p ON p.id = up.permission_id
      WHERE up.user_id = $1
        AND p.code = 'lesson.view.paid'
        AND (up.expires_at IS NULL OR up.expires_at > NOW())
    ) AS has_access
    `,
    [userId]
  );

  return res.rows[0]?.has_access === true;
}

export async function getCourseCatalog(session: Session | null) {
  await ensureCourseAccessSchema();

  const userId = session?.user?.id ?? null;
  const hasPaidPlan = await userHasPaidCoursePlan(userId ?? undefined);

  const res = await pool.query<CourseAccessRow>(
    `
    SELECT
      c.id,
      c.slug,
      c.title,
      c.description,
      c.price,
      c.is_paid,
      c.created_at,
      (ce.user_id IS NOT NULL) AS enrolled,
      EXISTS (
        SELECT 1
        FROM orders o
        JOIN order_items oi ON oi.order_id = o.id
        WHERE o.user_id = $1
          AND o.status = 'paid'
          AND oi.course_id = c.id
      ) AS purchased,
      ($2::boolean AND c.is_paid = true) AS plan_unlocked,
      (
        c.is_paid = false
        OR ($2::boolean AND c.is_paid = true)
        OR EXISTS (
          SELECT 1
          FROM orders o
          JOIN order_items oi ON oi.order_id = o.id
          WHERE o.user_id = $1
            AND o.status = 'paid'
            AND oi.course_id = c.id
        )
      ) AS can_enroll,
      CASE
        WHEN ce.user_id IS NOT NULL THEN 'Enrolled'
        WHEN c.is_paid = false THEN 'Free'
        WHEN $2::boolean THEN 'Included in plan'
        WHEN EXISTS (
          SELECT 1
          FROM orders o
          JOIN order_items oi ON oi.order_id = o.id
          WHERE o.user_id = $1
            AND o.status = 'paid'
            AND oi.course_id = c.id
        ) THEN 'Purchased'
        ELSE 'Paid'
      END AS access_label
    FROM courses c
    LEFT JOIN course_enrollments ce
      ON ce.course_id = c.id
     AND ce.user_id = $1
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
  const course = await pool.query<{
    id: number;
    is_paid: boolean;
    purchased: boolean;
  }>(
    `
    SELECT
      c.id,
      c.is_paid,
      EXISTS (
        SELECT 1
        FROM orders o
        JOIN order_items oi ON oi.order_id = o.id
        WHERE o.user_id = $1
          AND o.status = 'paid'
          AND oi.course_id = c.id
      ) AS purchased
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
