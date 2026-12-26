export type LessonCompletionRecord = {
  id: string;
  kind: "lesson-completed";
  learnerId: string;
  learnerName: string;
  courseId: string;
  courseName: string;
  lessonSlug: string;
  lessonTitle: string;
  occurredAt: string;
};

export type QuizAttemptRecord = {
  id: string;
  kind: "quiz-attempt";
  learnerId: string;
  learnerName: string;
  courseId: string;
  courseName: string;
  lessonSlug: string;
  lessonTitle: string;
  assessmentId: string;
  assessmentTitle: string;
  score: number;
  passed: boolean;
  correctAnswers: number;
  questionCount: number;
  passScore: number;
  occurredAt: string;
};

export type LearningProgressRecord = LessonCompletionRecord | QuizAttemptRecord;

const storageKey = "sarmad-learning-progress:v1";
export const learningProgressUpdatedEvent = "sarmad:learning-progress-updated";

export function readLearningProgress(): LearningProgressRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? "[]");
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is LearningProgressRecord => {
      const baseValid = Boolean(item && typeof item.id === "string" && typeof item.learnerId === "string" && typeof item.learnerName === "string" &&
        typeof item.courseId === "string" && typeof item.courseName === "string" && typeof item.lessonSlug === "string" &&
        typeof item.lessonTitle === "string" && typeof item.occurredAt === "string");
      if (!baseValid) return false;
      if (item.kind === "lesson-completed") return true;
      return item.kind === "quiz-attempt" && typeof item.assessmentId === "string" && typeof item.assessmentTitle === "string" &&
        typeof item.score === "number" && typeof item.passed === "boolean" && typeof item.correctAnswers === "number" &&
        typeof item.questionCount === "number" && typeof item.passScore === "number";
    });
  } catch {
    return [];
  }
}

function writeLearningProgress(records: LearningProgressRecord[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(records.slice(-5000)));
    window.dispatchEvent(new Event(learningProgressUpdatedEvent));
  } catch {
    // Local progress is optional when browser storage is unavailable or full.
  }
}

export function recordLessonCompletion(record: Omit<LessonCompletionRecord, "id" | "kind" | "occurredAt">) {
  const records = readLearningProgress();
  const id = `lesson:${record.learnerId}:${record.courseId}:${record.lessonSlug}`;
  if (!records.some((item) => item.id === id)) {
    writeLearningProgress([...records, { ...record, id, kind: "lesson-completed", occurredAt: new Date().toISOString() }]);
  }

  try {
    const legacyKey = `sarmad-read-lessons:${record.learnerId}:${record.courseId}`;
    const saved: unknown = JSON.parse(window.localStorage.getItem(legacyKey) ?? "[]");
    const slugs = Array.isArray(saved) ? saved.filter((slug): slug is string => typeof slug === "string") : [];
    if (!slugs.includes(record.lessonSlug)) window.localStorage.setItem(legacyKey, JSON.stringify([...slugs, record.lessonSlug]));
  } catch {
    // Keep the canonical local record even if legacy progress could not be updated.
  }
  void postProgress({ ...record, kind: "lesson-completed" });
}

export function recordQuizAttempt(record: Omit<QuizAttemptRecord, "id" | "kind" | "occurredAt">) {
  const saved = { ...record, id: `quiz:${record.learnerId}:${Date.now()}:${Math.random().toString(36).slice(2, 8)}`, kind: "quiz-attempt" as const, occurredAt: new Date().toISOString() };
  writeLearningProgress([...readLearningProgress(), saved]);
  void postProgress(saved);
}

async function postProgress(record: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  try {
    await fetch("/api/learning-work/progress", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(record) });
  } catch {
    // Keep the local event so it can be retried when the learner reconnects.
  }
}

export async function fetchServerLearningProgress(): Promise<LearningProgressRecord[]> {
  const response = await fetch("/api/learning-work/progress", { cache: "no-store" });
  if (!response.ok) throw new Error("Could not load shared learning progress");
  const data = await response.json() as { records?: LearningProgressRecord[] };
  return Array.isArray(data.records) ? data.records : [];
}

export async function syncLocalLearningProgress(userId: string) {
  const records = readLearningProgress().filter((record) => record.learnerId === userId);
  for (const record of records) await postProgress(record);
  const server = await fetchServerLearningProgress();
  const merged = [...server, ...readLearningProgress().filter((record) => !server.some((remote) => remote.id === record.id))];
  writeLearningProgress(merged);
  return server;
}
