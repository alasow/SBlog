import { pool } from "@/lib/db";

declare global {
  var learningWorkSchemaPromise: Promise<void> | undefined;
}

export function ensureLearningWorkSchema() {
  global.learningWorkSchemaPromise ??= (async () => {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS learning_work_items (
        id TEXT PRIMARY KEY,
        kind TEXT NOT NULL CHECK (kind IN ('homework', 'quiz', 'material')),
        teacher_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        teacher_name TEXT NOT NULL,
        title TEXT NOT NULL,
        instructions TEXT NOT NULL,
        course_id TEXT NOT NULL,
        course_slug TEXT NOT NULL,
        course_name TEXT NOT NULL,
        lesson_slug TEXT NOT NULL,
        lesson_title TEXT NOT NULL,
        due_at TIMESTAMPTZ,
        points INTEGER,
        resource_url TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS learning_work_items_course_idx ON learning_work_items(course_slug, due_at);
      CREATE TABLE IF NOT EXISTS learning_work_submissions (
        id BIGSERIAL PRIMARY KEY,
        item_id TEXT NOT NULL REFERENCES learning_work_items(id) ON DELETE CASCADE,
        learner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        learner_name TEXT NOT NULL,
        response TEXT NOT NULL,
        submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        feedback TEXT,
        reviewed_at TIMESTAMPTZ,
        UNIQUE (item_id, learner_id)
      );
      CREATE INDEX IF NOT EXISTS learning_work_submissions_item_idx ON learning_work_submissions(item_id, submitted_at DESC);
      CREATE TABLE IF NOT EXISTS learning_lesson_completions (
        learner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        learner_name TEXT NOT NULL,
        course_id TEXT NOT NULL,
        course_name TEXT NOT NULL,
        lesson_slug TEXT NOT NULL,
        lesson_title TEXT NOT NULL,
        occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        PRIMARY KEY (learner_id, course_id, lesson_slug)
      );
      CREATE TABLE IF NOT EXISTS learning_quiz_attempts (
        id TEXT PRIMARY KEY,
        learner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        learner_name TEXT NOT NULL,
        course_id TEXT NOT NULL,
        course_name TEXT NOT NULL,
        lesson_slug TEXT NOT NULL,
        lesson_title TEXT NOT NULL,
        assessment_id TEXT NOT NULL,
        assessment_title TEXT NOT NULL,
        score INTEGER NOT NULL CHECK (score BETWEEN 0 AND 100),
        passed BOOLEAN NOT NULL,
        correct_answers INTEGER NOT NULL CHECK (correct_answers >= 0),
        question_count INTEGER NOT NULL CHECK (question_count > 0),
        pass_score INTEGER NOT NULL CHECK (pass_score BETWEEN 0 AND 100),
        occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS learning_quiz_attempts_date_idx ON learning_quiz_attempts(occurred_at DESC);
      CREATE INDEX IF NOT EXISTS learning_quiz_attempts_learner_idx ON learning_quiz_attempts(learner_id, occurred_at DESC);
    `);
  })();
  return global.learningWorkSchemaPromise;
}
