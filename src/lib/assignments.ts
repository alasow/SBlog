export type AssignmentSubmission = {
  learnerId: string;
  learnerName: string;
  response: string;
  submittedAt: string;
  feedback?: string;
  reviewedAt?: string;
};

export type LocalAssignment = {
  id: string;
  kind: "homework" | "quiz" | "material";
  teacherId: string;
  teacherName: string;
  title: string;
  instructions: string;
  courseId: string;
  courseName: string;
  lessonSlug: string;
  lessonTitle: string;
  dueAt?: string;
  points?: number;
  resourceUrl?: string;
  createdAt: string;
  submissions: AssignmentSubmission[];
};

const storageKey = "sarmad-assignments:v1";
export const assignmentsUpdatedEvent = "sarmad:assignments-updated";

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isSubmission(value: unknown): value is AssignmentSubmission {
  if (!isObject(value)) return false;
  return typeof value.learnerId === "string" && typeof value.learnerName === "string" &&
    typeof value.response === "string" && typeof value.submittedAt === "string" &&
    (value.feedback === undefined || typeof value.feedback === "string") &&
    (value.reviewedAt === undefined || typeof value.reviewedAt === "string");
}

export function readAssignments(): LocalAssignment[] {
  if (typeof window === "undefined") return [];
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? "[]");
    if (!Array.isArray(value)) return [];
    return value.flatMap((item): LocalAssignment[] => {
      if (!isObject(item)) return [];
      const kind = item.kind === "quiz" || item.kind === "material" ? item.kind : "homework";
      const valid = typeof item.id === "string" && typeof item.teacherId === "string" && typeof item.teacherName === "string" &&
        typeof item.title === "string" && typeof item.instructions === "string" && typeof item.courseId === "string" &&
        typeof item.courseName === "string" && typeof item.lessonSlug === "string" && typeof item.lessonTitle === "string" &&
        (item.dueAt === undefined || typeof item.dueAt === "string") && (item.points === undefined || typeof item.points === "number") &&
        (item.resourceUrl === undefined || typeof item.resourceUrl === "string") && typeof item.createdAt === "string" &&
        Array.isArray(item.submissions) && item.submissions.every(isSubmission);
      return valid ? [{ ...item, kind } as unknown as LocalAssignment] : [];
    });
  } catch {
    return [];
  }
}

function writeAssignments(items: LocalAssignment[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(items.slice(-500)));
    window.dispatchEvent(new Event(assignmentsUpdatedEvent));
  } catch {
    // Assignments remain optional while this browser-local prototype is in use.
  }
}

export function createAssignment(input: Omit<LocalAssignment, "id" | "createdAt" | "submissions">) {
  const item: LocalAssignment = {
    ...input,
    id: `assignment:${Date.now()}:${Math.random().toString(36).slice(2, 9)}`,
    createdAt: new Date().toISOString(),
    submissions: [],
  };
  writeAssignments([item, ...readAssignments()]);
  return item;
}

export function submitAssignment(assignmentId: string, submission: AssignmentSubmission) {
  writeAssignments(readAssignments().map((assignment) => {
    if (assignment.id !== assignmentId) return assignment;
    const previous = assignment.submissions.filter((item) => item.learnerId !== submission.learnerId);
    return { ...assignment, submissions: [...previous, submission] };
  }));
}

export function reviewAssignment(assignmentId: string, learnerId: string, feedback: string) {
  writeAssignments(readAssignments().map((assignment) => assignment.id !== assignmentId ? assignment : {
    ...assignment,
    submissions: assignment.submissions.map((submission) => submission.learnerId !== learnerId ? submission : {
      ...submission,
      feedback,
      reviewedAt: new Date().toISOString(),
    }),
  }));
}

function replaceAssignments(items: LocalAssignment[]) {
  writeAssignments(items);
}

export async function fetchServerAssignments(): Promise<LocalAssignment[]> {
  const response = await fetch("/api/learning-work/assignments", { cache: "no-store" });
  if (!response.ok) throw new Error("Could not load shared coursework");
  const data = await response.json() as { assignments?: LocalAssignment[] };
  return Array.isArray(data.assignments) ? data.assignments : [];
}

export async function saveServerAssignment(action: "publish" | "submit" | "review", payload: Record<string, unknown>) {
  const response = await fetch("/api/learning-work/assignments", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, ...payload }),
  });
  const data = await response.json().catch(() => ({})) as { error?: string };
  if (!response.ok) throw new Error(data.error || "Could not save to shared coursework");
}

export async function syncLocalAssignments(role: "teacher" | "student", userId: string) {
  const local = readAssignments();
  let server: LocalAssignment[];
  if (role === "teacher") {
    server = await fetchServerAssignments();
    const known = new Set(server.map((item) => item.id));
    for (const item of local.filter((entry) => entry.teacherId === userId && !known.has(entry.id))) {
      await fetch("/api/learning-work/assignments", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "migrate-item", assignment: item }),
      });
    }
  } else {
    server = await fetchServerAssignments();
    const known = new Set(server.map((item) => item.id));
    let migratedSubmission = false;
    for (const item of local) {
      if (!known.has(item.id)) continue;
      const own = item.submissions.find((submission) => submission.learnerId === userId);
      if (own) {
        const response = await fetch("/api/learning-work/assignments", {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "migrate-submission", assignmentId: item.id, response: own.response }),
        });
        migratedSubmission ||= response.ok;
      }
    }
    const merged = migratedSubmission ? await fetchServerAssignments() : server;
    replaceAssignments(merged);
    return merged;
  }
  server = await fetchServerAssignments();
  const localForUser = role === "teacher"
    ? local.filter((item) => item.teacherId === userId && !server.some((remote) => remote.id === item.id))
    : [];
  const merged = [...server, ...localForUser];
  replaceAssignments(merged);
  return merged;
}
