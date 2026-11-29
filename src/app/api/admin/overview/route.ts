import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [summaryResult, activityResult, recentResult] = await Promise.all([
      pool.query(`
        SELECT
          (SELECT COUNT(*)::int FROM users u JOIN roles r ON r.id = u.role_id WHERE LOWER(r.name) IN ('student', 'learner')) AS learners,
          (SELECT COUNT(*)::int FROM courses) AS courses,
          (SELECT COUNT(*)::int FROM users u JOIN roles r ON r.id = u.role_id WHERE LOWER(r.name) IN ('teacher', 'instructor')) AS teachers,
          (SELECT COUNT(*)::int FROM course_enrollments WHERE enrolled_at >= date_trunc('month', NOW())) AS monthly_enrollments,
          (SELECT COUNT(*)::int FROM users u JOIN roles r ON r.id = u.role_id WHERE LOWER(r.name) IN ('teacher', 'instructor') AND u.email_verified IS NOT TRUE) AS teacher_verifications,
          (SELECT COUNT(*)::int FROM users) AS total_users,
          (SELECT COUNT(*)::int FROM users WHERE email_verified IS TRUE) AS verified_users,
          (SELECT COUNT(*)::int FROM users WHERE email_verified IS NOT TRUE) AS unverified_users,
          (SELECT COUNT(*)::int FROM courses c WHERE NOT EXISTS (SELECT 1 FROM course_enrollments ce WHERE ce.course_id = c.id)) AS courses_without_enrollments
      `),
      pool.query(`
        SELECT days.day::date AS date, COUNT(ce.user_id)::int AS enrollments
        FROM generate_series(CURRENT_DATE - INTERVAL '29 days', CURRENT_DATE, INTERVAL '1 day') AS days(day)
        LEFT JOIN course_enrollments ce ON ce.enrolled_at >= days.day AND ce.enrolled_at < days.day + INTERVAL '1 day'
        GROUP BY days.day
        ORDER BY days.day
      `),
      pool.query(`
        SELECT u.fullname, u.email, r.name AS role, c.title AS course_title, ce.enrolled_at
        FROM course_enrollments ce
        JOIN users u ON u.id = ce.user_id
        LEFT JOIN roles r ON r.id = u.role_id
        JOIN courses c ON c.id = ce.course_id
        ORDER BY ce.enrolled_at DESC NULLS LAST
        LIMIT 6
      `),
    ]);

    const summary = summaryResult.rows[0] ?? {};
    const totalUsers = Number(summary.total_users ?? 0);
    const verifiedUsers = Number(summary.verified_users ?? 0);
    const activity = activityResult.rows.map((row: { date: Date | string; enrollments: number }) => ({
      date: row.date,
      enrollments: Number(row.enrollments),
    }));

    return NextResponse.json({
      summary: {
        learners: Number(summary.learners ?? 0),
        courses: Number(summary.courses ?? 0),
        teachers: Number(summary.teachers ?? 0),
        monthlyEnrollments: Number(summary.monthly_enrollments ?? 0),
        completionRate: null,
        reviewsPending: null,
        teacherVerifications: Number(summary.teacher_verifications ?? 0),
        institutionRequests: null,
        verifiedRate: totalUsers ? Math.round((verifiedUsers / totalUsers) * 100) : 0,
        coursesWithLearnersRate: summary.courses
          ? Math.round(((Number(summary.courses) - Number(summary.courses_without_enrollments ?? 0)) / Number(summary.courses)) * 100)
          : 0,
        unverifiedUsers: Number(summary.unverified_users ?? 0),
        coursesWithoutEnrollments: Number(summary.courses_without_enrollments ?? 0),
      },
      activity,
      enrollmentActivity: activity,
      recentActivity: recentResult.rows.map((row: { fullname: string | null; email: string; role: string | null; course_title: string; enrolled_at: Date | null }) => ({
        name: row.fullname?.trim() || row.email,
        role: row.role ?? "Learner",
        activity: `Enrolled in “${row.course_title}”`,
        happenedAt: row.enrolled_at,
        status: "Enrolled",
      })),
    });
  } catch (error) {
    console.error("Failed to load admin overview", error);
    return NextResponse.json({ error: "Admin overview data is unavailable." }, { status: 500 });
  }
}
