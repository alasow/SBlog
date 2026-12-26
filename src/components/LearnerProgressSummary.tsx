"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, BarChart3, BookCheck, BookOpenCheck, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { learningProgressUpdatedEvent, readLearningProgress, syncLocalLearningProgress, type LearningProgressRecord } from "@/lib/learning-progress";

export default function LearnerProgressSummary({ userId }: { userId: string }) {
  const [records, setRecords] = useState<LearningProgressRecord[]>([]);
  useEffect(() => {
    const sync = () => { void syncLocalLearningProgress(userId).then((remote) => setRecords(remote.filter((record) => record.learnerId === userId))).catch(() => setRecords(readLearningProgress().filter((record) => record.learnerId === userId))); };
    sync();
    window.addEventListener(learningProgressUpdatedEvent, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(learningProgressUpdatedEvent, sync);
      window.removeEventListener("storage", sync);
    };
  }, [userId]);

  const completions = records.filter((record) => record.kind === "lesson-completed");
  const attempts = records.filter((record): record is Extract<LearningProgressRecord, { kind: "quiz-attempt" }> => record.kind === "quiz-attempt");
  const average = attempts.length ? Math.round(attempts.reduce((sum, attempt) => sum + attempt.score, 0) / attempts.length) : null;
  const recent = useMemo(() => records.slice().sort((a, b) => Date.parse(b.occurredAt) - Date.parse(a.occurredAt)).slice(0, 4), [records]);

  return (
    <section aria-labelledby="learner-progress-title" className="mt-5 overflow-hidden rounded-lg border border-[#dbe3ef] bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e7ebf2] bg-[#f8faff] px-5 py-3.5"><div><h2 id="learner-progress-title" className="text-sm font-semibold text-[#172033]">My progress</h2><p className="mt-0.5 text-[11px] text-[#718096]">Lesson completion and quiz results saved to your account.</p></div><span className="rounded-md border border-[#dbe3ef] bg-white px-2.5 py-1 text-[10px] font-medium text-[#65748b]">Synced</span></div>
      <div className="grid gap-0 divide-y divide-[#edf0f5] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <ProgressStat icon={BookCheck} label="Lessons completed" value={completions.length} />
        <ProgressStat icon={BookOpenCheck} label="Quiz attempts" value={attempts.length} />
        <ProgressStat icon={BarChart3} label="Average quiz score" value={average === null ? "—" : `${average}%`} />
      </div>
      <div className="border-t border-[#edf0f5] px-4 py-3 sm:px-5">
        {recent.length ? <div className="divide-y divide-[#edf0f5]">{recent.map((record) => <div key={record.id} className="flex flex-wrap items-center gap-2 py-2 first:pt-0 last:pb-0"><CheckCircle2 className={`h-4 w-4 shrink-0 ${record.kind === "lesson-completed" || record.passed ? "text-[#3f8068]" : "text-amber-600"}`} /><span className="min-w-0 flex-1 truncate text-xs text-[#53627a]">{record.kind === "lesson-completed" ? `${record.lessonTitle} completed` : `${record.assessmentTitle} · ${record.score}%`}</span><span className="shrink-0 text-[10px] text-[#8794aa]">{new Date(record.occurredAt).toLocaleDateString()}</span></div>)}</div> : <p className="py-2 text-xs text-[#718096]">Your completed lessons and quiz scores will appear here.</p>}
        <Link href="/my-courses" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#373dbb] hover:underline">Continue learning<ArrowRight className="h-3.5 w-3.5" /></Link>
      </div>
    </section>
  );
}

function ProgressStat({ icon: Icon, label, value }: { icon: typeof BookCheck; label: string; value: number | string }) {
  return <div className="flex items-center gap-3 px-5 py-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-[#eef0ff] text-[#373dbb]"><Icon className="h-4 w-4" /></span><span><span className="block text-[11px] text-[#718096]">{label}</span><span className="mt-0.5 block text-lg font-semibold leading-none text-[#172033]">{typeof value === "number" ? value.toLocaleString() : value}</span></span></div>;
}
