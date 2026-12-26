import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import categories from "@/data/categories.json";
import lessons from "@/data/lessons.json";
import { pool } from "@/lib/db";
import { ensureLearningWorkSchema } from "@/lib/server/learningWorkStore";

const staff = (role?: string) => role === "teacher" || role === "admin";
const str = (value: unknown, max = 300) => typeof value === "string" ? value.trim().slice(0, max) : "";

export async function GET() {
  const session = await getServerSession(authOptions);
  const id = session?.user?.id;
  if (!id) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  if (session.user.role !== "student" && !staff(session.user.role)) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  try {
    await ensureLearningWorkSchema();
    const params = session.user.role === "student" ? [id] : [];
    const where = session.user.role === "student" ? "WHERE learner_id = $1" : "";
    const [completed, attempts] = await Promise.all([
      pool.query(`SELECT learner_id, learner_name, course_id, course_name, lesson_slug, lesson_title, occurred_at FROM learning_lesson_completions ${where}`, params),
      pool.query(`SELECT id, learner_id, learner_name, course_id, course_name, lesson_slug, lesson_title, assessment_id, assessment_title, score, passed, correct_answers, question_count, pass_score, occurred_at FROM learning_quiz_attempts ${where}`, params),
    ]);
    const records = [
      ...completed.rows.map((r) => ({ id: `lesson:${r.learner_id}:${r.course_id}:${r.lesson_slug}`, kind: "lesson-completed", learnerId: r.learner_id, learnerName: r.learner_name, courseId: r.course_id, courseName: r.course_name, lessonSlug: r.lesson_slug, lessonTitle: r.lesson_title, occurredAt: new Date(r.occurred_at).toISOString() })),
      ...attempts.rows.map((r) => ({ id: r.id, kind: "quiz-attempt", learnerId: r.learner_id, learnerName: r.learner_name, courseId: r.course_id, courseName: r.course_name, lessonSlug: r.lesson_slug, lessonTitle: r.lesson_title, assessmentId: r.assessment_id, assessmentTitle: r.assessment_title, score: r.score, passed: r.passed, correctAnswers: r.correct_answers, questionCount: r.question_count, passScore: r.pass_score, occurredAt: new Date(r.occurred_at).toISOString() })),
    ].sort((a, b) => Date.parse(b.occurredAt) - Date.parse(a.occurredAt));
    return NextResponse.json({ records });
  } catch (error) {
    console.error("Learning progress read failed", error);
    return NextResponse.json({ error: "Could not load learning progress" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  const learnerId = session?.user?.id;
  if (!learnerId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  if (session.user.role !== "student") return NextResponse.json({ error: "Student access required" }, { status: 403 });
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request" }, { status: 400 }); }
  const courseId = str(body.courseId, 100);
  const lessonSlug = str(body.lessonSlug, 160);
  const course = categories.find((item) => item.id === courseId);
  const lesson = lessons.find((item) => item.category_id === courseId && item.slug === lessonSlug);
  if (!course || !lesson) return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
  try {
    await ensureLearningWorkSchema();
    const learnerName = str(session.user.fullname, 160) || session.user.email || "Student";
    if (body.kind === "lesson-completed") {
      await pool.query(`INSERT INTO learning_lesson_completions (learner_id, learner_name, course_id, course_name, lesson_slug, lesson_title) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (learner_id, course_id, lesson_slug) DO NOTHING`, [learnerId, learnerName, courseId, course.name.replaceAll("_", " "), lessonSlug, lesson.title]);
      return NextResponse.json({ ok: true });
    }
    if (body.kind === "quiz-attempt") {
      const assessmentId = str(body.assessmentId, 160);
      const assessmentTitle = str(body.assessmentTitle, 240);
      const score = Number(body.score);
      const correctAnswers = Number(body.correctAnswers);
      const questionCount = Number(body.questionCount);
      const passScore = Number(body.passScore);
      if (!assessmentId || !assessmentTitle || !Number.isInteger(score) || score < 0 || score > 100 || !Number.isInteger(correctAnswers) || correctAnswers < 0 || !Number.isInteger(questionCount) || questionCount < 1 || correctAnswers > questionCount || !Number.isInteger(passScore) || passScore < 0 || passScore > 100) return NextResponse.json({ error: "Quiz result is invalid" }, { status: 400 });
      const id = str(body.id, 200) || `quiz:${randomUUID()}`;
      const passed = score >= passScore;
      await pool.query(`INSERT INTO learning_quiz_attempts (id, learner_id, learner_name, course_id, course_name, lesson_slug, lesson_title, assessment_id, assessment_title, score, passed, correct_answers, question_count, pass_score) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) ON CONFLICT (id) DO NOTHING`, [id, learnerId, learnerName, courseId, course.name.replaceAll("_", " "), lessonSlug, lesson.title, assessmentId, assessmentTitle, score, passed, correctAnswers, questionCount, passScore]);
      return NextResponse.json({ ok: true, id });
    }
    return NextResponse.json({ error: "Unknown progress record" }, { status: 400 });
  } catch (error) {
    console.error("Learning progress save failed", error);
    return NextResponse.json({ error: "Could not save learning progress" }, { status: 500 });
  }
}
