"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { Check, Circle, Clock3, HelpCircle, Play, X } from "lucide-react";
import type { QuizQuestion } from "./Quiz1";
import categories from "@/data/categories.json";
import lessons from "@/data/lessons.json";
import { courseMeta } from "@/data/courseMeta";
import { fetchServerLearningProgress, learningProgressUpdatedEvent, readLearningProgress, recordQuizAttempt, type LearningProgressRecord } from "@/lib/learning-progress";

const Quiz1 = dynamic(() => import("./Quiz1"), {
  loading: () => <p role="status" className="p-5 text-sm text-[#65748b]">Opening quiz…</p>,
});

type QuizInfo = {
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  duration: string;
  passScore: number;
  questions: number;
  description: string;
  topics: string[];
  learning: string[];
  audience: string;
};

const legacyQuizQuestions: QuizQuestion[] = [
  { question: "Which method adds an item to the end of a Python list?", options: ["len()", "append()", "insert()", "remove()"], correct: [1] },
  { question: "Which keyword defines a Python function?", options: ["def", "func", "function", "lambda"], correct: [0] },
  { question: "Which Python type represents a whole number?", options: ["int", "float", "str", "list"], correct: [0] },
];

function parseQuestions(data?: string): QuizQuestion[] {
  if (data === undefined) return legacyQuizQuestions;
  try {
    const decoded: unknown = JSON.parse(decodeURIComponent(data));
    return Array.isArray(decoded) ? decoded.filter((item): item is QuizQuestion =>
      Boolean(item && typeof item.question === "string" && Array.isArray(item.options) && item.options.every((option: unknown) => typeof option === "string") && Array.isArray(item.correct) && item.correct.length && item.correct.every((answer: number) => Number.isInteger(answer) && answer >= 0 && answer < item.options.length)),
    ) : [];
  } catch { return []; }
}

export default function QuizCard({ quiz, questionItemsData, assessmentId }: { quiz: QuizInfo; questionItemsData?: string; assessmentId?: string }) {
  const [view, setView] = useState<"quiz" | null>(null);
  const [taken, setTaken] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const { data: session } = useSession();
  const questions = parseQuestions(questionItemsData);
  const parts = pathname.split("/").filter(Boolean);
  const courseId = parts[0] === "lessons" ? parts[1] : parts[0] === "open-courses" ? categories.find((item) => item.slug === parts[1] || item.id.toLowerCase() === parts[1])?.id : undefined;
  const lessonSlug = courseId ? parts[2] : undefined;
  const lesson = lessons.find((item) => item.category_id === courseId && item.slug === lessonSlug);
  const quizId = assessmentId ?? `${courseId ?? pathname}:${lessonSlug ?? ""}:${quiz.title}`;
  const completionKey = `sarmad:quiz-taken:v1:${session?.user.id ?? "guest"}:${pathname}:${quizId}`;
  const guestKey = `sarmad:quiz-taken:${pathname}:${quizId}`;
  const learnerId = session?.user.role === "student" ? session.user.id : null;
  const isOpen = view !== null;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (isOpen && !element.open) element.showModal();
    if (!isOpen && element.open) element.close();
  }, [isOpen]);

  useEffect(() => {
    let active = true;
    const matches = (record: LearningProgressRecord) => record.kind === "quiz-attempt" && record.learnerId === learnerId && record.courseId === courseId && record.lessonSlug === lessonSlug && record.assessmentId === quizId;
    const sync = () => {
      let saved = false;
      try {
        saved = localStorage.getItem(completionKey) === "true" ||
          (!session?.user && sessionStorage.getItem(guestKey) === "true");
      } catch { /* Storage may be unavailable. */ }
      setTaken(saved || Boolean(learnerId && lesson && readLearningProgress().some(matches)));
    };
    sync();
    if (learnerId && lesson) void fetchServerLearningProgress().then((records) => {
      if (active && records.some(matches)) setTaken(true);
    }).catch(() => undefined);
    window.addEventListener(learningProgressUpdatedEvent, sync);
    window.addEventListener("storage", sync);
    return () => { active = false; window.removeEventListener(learningProgressUpdatedEvent, sync); window.removeEventListener("storage", sync); };
  }, [learnerId, courseId, lessonSlug, quizId, completionKey, guestKey, session?.user, lesson]);

  function complete(result: { score: number; passed: boolean; correctAnswers: number; questionCount: number; passScore: number }) {
    try { localStorage.setItem(completionKey, "true"); } catch { /* Keep the in-memory status. */ }
    setTaken(true);
    if (learnerId && courseId && lessonSlug && lesson) {
      recordQuizAttempt({
        learnerId, learnerName: session?.user.fullname?.trim() || session?.user.email || "Student",
        courseId, courseName: courseMeta[courseId]?.title ?? categories.find((item) => item.id === courseId)?.name.replaceAll("_", " ") ?? courseId,
        lessonSlug, lessonTitle: lesson.title, assessmentId: quizId, assessmentTitle: quiz.title, ...result,
      });
    } else if (!session?.user) {
      try { sessionStorage.setItem(guestKey, "true"); } catch { /* Storage may be unavailable. */ }
    }
  }

  return <>
    <section aria-label={quiz.title} className="my-1 flex items-center gap-1 rounded-md border border-[#d9e3f1] bg-[#f8faff] px-1.5">
      <h3 className="mr-1.5 text-xs font-semibold text-[#373dbb]">QUIZ</h3>
      <div className="flex min-w-0 flex-1 items-center justify-center gap-2 text-xs leading-none text-[#53627a] sm:gap-3">
        <span className="inline-flex items-center gap-1 whitespace-nowrap"><Clock3 className="h-3.5 w-3.5 text-[#287b91]" aria-hidden="true" />{quiz.duration}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap"><HelpCircle className="h-3.5 w-3.5 text-[#b77918]" aria-hidden="true" />{questions.length} questions</span>
        <span role="status" className={`inline-flex items-center gap-1 whitespace-nowrap font-medium ${taken ? "text-[#267454]" : "text-[#65748b]"}`}>
          {taken ? <Check className="h-4 w-4" aria-hidden="true" /> : <Circle className="h-4 w-4" aria-hidden="true" />}
          {taken ? "Taken" : "Not taken"}
        </span>
      </div>
      <button type="button" disabled={!questions.length} onClick={() => setView("quiz")} aria-label={taken ? "Retake quiz" : "Take quiz"} title={taken ? "Retake quiz" : "Take quiz"} className="relative ml-auto grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#373dbb] text-white before:absolute before:-inset-1 hover:bg-[#2e34a4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#373dbb] disabled:opacity-50"><Play className="h-2.5 w-2.5" aria-hidden="true" /></button>
    </section>

    <dialog ref={dialog} aria-labelledby="quiz-dialog-title" onClose={() => setView(null)} onClick={(event) => { if (event.target === event.currentTarget) setView(null); }} className="fixed inset-0 m-auto max-h-[90dvh] w-[min(640px,calc(100%-2rem))] overflow-y-auto rounded-xl border border-[#d9e3f1] bg-white p-0 text-[#172033] shadow-2xl backdrop:bg-[#101a2e]/50">
      <div className="flex items-start justify-between gap-3 border-b border-[#e1e7f0] bg-[#f5f7ff] px-5 py-4">
        <div><p className="text-xs font-semibold uppercase tracking-wide text-[#5264a4]">Quiz practice</p><h2 id="quiz-dialog-title" className="mt-1 text-lg font-semibold">{quiz.title}</h2></div>
        <button type="button" onClick={() => setView(null)} aria-label="Close quiz dialog" className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-[#53627a] hover:bg-[#e8ecf8]"><X className="h-5 w-5" /></button>
      </div>
      <div className="p-4 sm:p-5">
        {view === "quiz" && <Quiz1 questions={questions} passScore={quiz.passScore} mode={questionItemsData !== undefined || Boolean(learnerId && lesson) ? "assessment" : "practice"} onComplete={complete} onExit={() => setView(null)} />}
      </div>
    </dialog>
  </>;
}
