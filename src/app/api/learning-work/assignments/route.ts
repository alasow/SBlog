import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import categories from "@/data/categories.json";
import lessons from "@/data/lessons.json";
import { getEnrolledCourses } from "@/lib/course-access";
import { pool } from "@/lib/db";
import { ensureLearningWorkSchema } from "@/lib/server/learningWorkStore";

type WorkKind = "homework" | "quiz" | "material";
type WorkRow = {
  id: string; kind: WorkKind; teacher_id: string; teacher_name: string; title: string; instructions: string;
  course_id: string; course_slug: string; course_name: string; lesson_slug: string; lesson_title: string;
  due_at: Date | null; points: number | null; resource_url: string | null; created_at: Date;
};

const isStaff = (role?: string) => role === "teacher" || role === "admin";
const isWorkKind = (value: unknown): value is WorkKind => value === "homework" || value === "quiz" || value === "material";
const text = (value: unknown, max: number) => typeof value === "string" ? value.trim().slice(0, max) : "";
const courseKey = (value: string) => value.trim().toLowerCase().replace(/[_\s]+/g, "-").replace(/[^a-z0-9-]/g, "").replace(/-+/g, "-").replace(/^-|-$/g, "");
const iso = (value: Date | string | null | undefined) => value ? new Date(value).toISOString() : undefined;

function enrolledCourseKeys(courses: Awaited<ReturnType<typeof getEnrolledCourses>>) {
  const slugs = new Set<string>();
  const ids = new Set<string>();
  for (const course of courses) {
    slugs.add(course.slug);
    const courseKeys = new Set([course.slug, course.title].map(courseKey));
    const category = categories.find((item) => [item.id, item.slug, item.name].some((value) => courseKeys.has(courseKey(String(value)))));
    if (category) {
      slugs.add(category.slug);
      ids.add(category.id);
    }
  }
  return { slugs: [...slugs], ids: [...ids] };
}

function assignment(row: WorkRow, submissions: Array<{ learner_id: string; learner_name: string; response: string; submitted_at: Date; feedback: string | null; reviewed_at: Date | null }>) {
  return {
    id: row.id, kind: row.kind, teacherId: row.teacher_id, teacherName: row.teacher_name,
    title: row.title, instructions: row.instructions, courseId: row.course_id, courseName: row.course_name,
    lessonSlug: row.lesson_slug, lessonTitle: row.lesson_title,
    ...(row.due_at ? { dueAt: iso(row.due_at) } : {}), ...(row.points !== null ? { points: row.points } : {}),
    ...(row.resource_url ? { resourceUrl: row.resource_url } : {}), createdAt: iso(row.created_at),
    submissions: submissions.map((item) => ({ learnerId: item.learner_id, learnerName: item.learner_name, response: item.response,
      submittedAt: iso(item.submitted_at), ...(item.feedback ? { feedback: item.feedback } : {}), ...(item.reviewed_at ? { reviewedAt: iso(item.reviewed_at) } : {}) })),
  };
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const id = session.user.id;
  if (session?.user?.role !== "student" && !isStaff(session?.user?.role)) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  try {
    await ensureLearningWorkSchema();
    let rows: WorkRow[];
    if (session?.user?.role === "student") {
      const enrolled = await getEnrolledCourses(session);
      const allowed = enrolledCourseKeys(enrolled);
      if (!allowed.slugs.length && !allowed.ids.length) return NextResponse.json({ assignments: [] });
      const result = await pool.query<WorkRow>("SELECT * FROM learning_work_items WHERE course_slug = ANY($1::text[]) OR course_id = ANY($2::text[]) ORDER BY created_at DESC", [allowed.slugs, allowed.ids]);
      rows = result.rows;
    } else {
      const result = await pool.query<WorkRow>("SELECT * FROM learning_work_items ORDER BY created_at DESC");
      rows = result.rows;
    }
    if (!rows.length) return NextResponse.json({ assignments: [] });
    const submissions = await pool.query<{ item_id: string; learner_id: string; learner_name: string; response: string; submitted_at: Date; feedback: string | null; reviewed_at: Date | null }>(
      `SELECT item_id, learner_id, learner_name, response, submitted_at, feedback, reviewed_at FROM learning_work_submissions WHERE item_id = ANY($1::text[]) ${session.user.role === "student" ? "AND learner_id = $2" : ""} ORDER BY submitted_at DESC`,
      session.user.role === "student" ? [rows.map((row) => row.id), id] : [rows.map((row) => row.id)]
    );
    return NextResponse.json({ assignments: rows.map((row) => assignment(row, submissions.rows.filter((entry) => entry.item_id === row.id))) });
  } catch (error) {
    console.error("Learning work list failed", error);
    return NextResponse.json({ error: "Could not load coursework" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const id = session.user.id;
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request" }, { status: 400 }); }
  const action = body.action;
  try {
    await ensureLearningWorkSchema();
    if (action === "publish" || action === "migrate-item") {
      if (!isStaff(session.user.role)) return NextResponse.json({ error: "Teacher access required" }, { status: 403 });
      const item = (body.assignment && typeof body.assignment === "object" ? body.assignment : body) as Record<string, unknown>;
      const kind = item.kind;
      const courseId = text(item.courseId, 100);
      const lessonSlug = text(item.lessonSlug, 160);
      const courseName = text(item.courseName, 160);
      const course = categories.find((entry) => entry.id === courseId) ??
        categories.find((entry) => entry.slug === courseId) ??
        categories.find((entry) => courseKey(entry.name) === courseKey(courseName));
      const lesson = course && lessons.find((entry) => entry.category_id === course.id && entry.slug === lessonSlug);
      const isMigration = action === "migrate-item";
      const title = text(item.title, 120);
      const instructions = text(item.instructions, 5000);
      const dueAt = typeof item.dueAt === "string" ? new Date(item.dueAt) : null;
      const points = Number(item.points);
      const resourceUrl = text(item.resourceUrl, 2048);
      let safeUrl = false;
      if (resourceUrl) { try { safeUrl = ["http:", "https:"].includes(new URL(resourceUrl).protocol); } catch { safeUrl = false; } }
      if (!isWorkKind(kind) || !course || !lesson || !title || !instructions ||
          (kind !== "material" && (!dueAt || Number.isNaN(dueAt.getTime()) || (!isMigration && dueAt.getTime() < Date.now()))) ||
          (kind === "homework" && (!Number.isInteger(points) || points < 1 || points > 1000)) ||
          (kind === "material" && !safeUrl)) return NextResponse.json({ error: "Check the item details and try again" }, { status: 400 });
      const itemId = typeof item.id === "string" && item.id.length > 0 && item.id.length < 200 ? item.id : `work:${randomUUID()}`;
      const teacherName = text(session.user.fullname, 160) || session.user.email || "Sarmad Teacher";
      const result = await pool.query<WorkRow>(
        `INSERT INTO learning_work_items (id, kind, teacher_id, teacher_name, title, instructions, course_id, course_slug, course_name, lesson_slug, lesson_title, due_at, points, resource_url)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
         ON CONFLICT (id) DO UPDATE SET id = EXCLUDED.id
         RETURNING *`,
        [itemId, kind, id, teacherName, title, instructions, courseId, course.slug, course.name.replaceAll("_", " "), lessonSlug, lesson.title,
          kind === "material" ? null : dueAt, kind === "homework" ? points : null, kind === "material" ? resourceUrl : null]
      );
      if (result.rows[0].teacher_id !== id && session.user.role !== "admin") return NextResponse.json({ error: "Item ownership does not match" }, { status: 403 });
      return NextResponse.json({ assignment: assignment(result.rows[0], []) }, { status: 201 });
    }

    if (action === "submit" || action === "migrate-submission") {
      if (session.user.role !== "student") return NextResponse.json({ error: "Student access required" }, { status: 403 });
      const itemId = text(body.assignmentId ?? body.itemId, 200);
      const responseText = text(body.response, 10000);
      if (!itemId || !responseText) return NextResponse.json({ error: "Write a response before submitting" }, { status: 400 });
      const enrolled = await getEnrolledCourses(session);
      const allowed = enrolledCourseKeys(enrolled);
      const work = await pool.query<{ id: string; kind: string; course_slug: string }>("SELECT id, kind, course_slug FROM learning_work_items WHERE id = $1", [itemId]);
      const item = work.rows[0];
      if (!item || item.kind !== "homework" || !allowed.slugs.includes(item.course_slug)) return NextResponse.json({ error: "Homework is unavailable for this account" }, { status: 404 });
      const learnerName = text(session.user.fullname, 160) || session.user.email || "Student";
      const saved = await pool.query("INSERT INTO learning_work_submissions (item_id, learner_id, learner_name, response) VALUES ($1,$2,$3,$4) ON CONFLICT (item_id, learner_id) DO UPDATE SET learner_name = EXCLUDED.learner_name, response = EXCLUDED.response, submitted_at = NOW(), feedback = NULL, reviewed_at = NULL RETURNING item_id, learner_id, learner_name, response, submitted_at, feedback, reviewed_at", [itemId, id, learnerName, responseText]);
      const entry = saved.rows[0];
      return NextResponse.json({ submission: { learnerId: entry.learner_id, learnerName: entry.learner_name, response: entry.response, submittedAt: iso(entry.submitted_at), ...(entry.feedback ? { feedback: entry.feedback } : {}), ...(entry.reviewed_at ? { reviewedAt: iso(entry.reviewed_at) } : {}) } });
    }

    if (action === "review") {
      if (!isStaff(session.user.role)) return NextResponse.json({ error: "Teacher access required" }, { status: 403 });
      const itemId = text(body.assignmentId, 200);
      const learnerId = text(body.learnerId, 100);
      const feedback = text(body.feedback, 2000);
      const saved = await pool.query(
        `UPDATE learning_work_submissions s SET feedback = $3, reviewed_at = NOW()
         FROM learning_work_items i WHERE s.item_id = i.id AND s.item_id = $1 AND s.learner_id = $2
         AND ($4 = 'admin' OR i.teacher_id = $5)
         RETURNING s.item_id`, [itemId, learnerId, feedback, session.user.role, id]
      );
      if (!saved.rowCount) return NextResponse.json({ error: "Submission not found or not yours to review" }, { status: 404 });
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (error) {
    console.error("Learning work update failed", error);
    return NextResponse.json({ error: "Could not save coursework" }, { status: 500 });
  }
}
