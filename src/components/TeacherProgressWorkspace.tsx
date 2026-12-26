"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowRight, BarChart3, BookOpen, CheckCircle2, CircleAlert, ClipboardList, FilePlus2, Layers3, LibraryBig, PlayCircle, RefreshCw, Search, Users } from "lucide-react";
import SarmadLogo from "@/components/SarmadLogo";
import WorkspaceLogoutButton from "@/components/WorkspaceLogoutButton";
import TeacherWorkspaceChrome from "@/components/TeacherWorkspaceChrome";
import TeacherSidebarControl, { useTeacherSidebarCollapsed } from "@/components/TeacherSidebarControl";
import { fetchServerLearningProgress, learningProgressUpdatedEvent, readLearningProgress, type LearningProgressRecord } from "@/lib/learning-progress";

type Course = { id: string; name: string; slug: string };
type Lesson = { id: string; title: string; slug: string; category_id: string; group: string; order: number };

const workspaceLinks = [
  { label: "Overview", href: "/dashboard/teacher", icon: Activity },
  { label: "Lesson builder", href: "/dashboard/teacher/lesson-builder", icon: FilePlus2 },
  { label: "Curriculum", href: "/dashboard/teacher/curriculum", icon: Layers3 },
  { label: "Coursework", href: "/dashboard/teacher/assignments", icon: ClipboardList },
  { label: "Progress & results", href: "/dashboard/teacher/progress", icon: BarChart3 },
  { label: "Course catalog", href: "/courses", icon: LibraryBig },
  { label: "Learner preview", href: "/lessons", icon: PlayCircle },
];

function latestAttempts(records: LearningProgressRecord[]) {
  const latest = new Map<string, Extract<LearningProgressRecord, { kind: "quiz-attempt" }>>();
  for (const record of records) {
    if (record.kind !== "quiz-attempt") continue;
    const key = `${record.learnerId}:${record.assessmentId}`;
    const previous = latest.get(key);
    if (!previous || Date.parse(record.occurredAt) > Date.parse(previous.occurredAt)) latest.set(key, record);
  }
  return Array.from(latest.values());
}

export default function TeacherProgressWorkspace({ courses, lessons, displayName }: { courses: Course[]; lessons: Lesson[]; displayName: string }) {
  const [records, setRecords] = useState<LearningProgressRecord[]>([]);
  const [courseId, setCourseId] = useState("all");
  const [search, setSearch] = useState("");
  const [followUpOpen, setFollowUpOpen] = useState(false);
  const { collapsed: sidebarCollapsed, toggle: toggleSidebar } = useTeacherSidebarCollapsed();

  useEffect(() => {
    let active = true;
    const sync = () => { void fetchServerLearningProgress().then((server) => { if (active) setRecords(server); }).catch(() => { if (active) setRecords(readLearningProgress()); }); };
    sync();
    const timer = window.setInterval(sync, 30000);
    window.addEventListener("focus", sync);
    window.addEventListener(learningProgressUpdatedEvent, sync);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", sync);
      window.removeEventListener(learningProgressUpdatedEvent, sync);
    };
  }, []);

  const scopedRecords = useMemo(() => records.filter((record) => courseId === "all" || record.courseId === courseId), [records, courseId]);
  const attempts = scopedRecords.filter((record): record is Extract<LearningProgressRecord, { kind: "quiz-attempt" }> => record.kind === "quiz-attempt");
  const completions = scopedRecords.filter((record) => record.kind === "lesson-completed");
  const latest = latestAttempts(scopedRecords);
  const needsSupport = latest.filter((attempt) => !attempt.passed);
  const learnerCount = new Set(scopedRecords.map((record) => record.learnerId)).size;
  const averageScore = attempts.length ? Math.round(attempts.reduce((total, attempt) => total + attempt.score, 0) / attempts.length) : null;
  const term = search.trim().toLowerCase();
  const filteredNeedsSupport = needsSupport.filter((record) => [record.learnerName, record.courseName, record.lessonTitle, record.assessmentTitle].some((value) => value.toLowerCase().includes(term)));
  const filteredActivity = scopedRecords.slice().sort((a, b) => Date.parse(b.occurredAt) - Date.parse(a.occurredAt)).filter((record) => [record.learnerName, record.courseName, record.lessonTitle, record.kind === "quiz-attempt" ? record.assessmentTitle : "lesson complete"].some((value) => value.toLowerCase().includes(term))).slice(0, 50);
  const initials = displayName.split(/[\s@]/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("");

  return (
    <main className="min-h-screen bg-[#f5f7fc] text-[#0f172a]">
      <TeacherWorkspaceChrome displayName={displayName} current="Progress & results" />

      <div className={`mx-auto min-h-[calc(100vh-104px)] max-w-[1600px] overflow-clip bg-white lg:mx-5 lg:mb-5 lg:grid ${sidebarCollapsed ? "lg:grid-cols-[68px_minmax(0,1fr)]" : "lg:grid-cols-[255px_minmax(0,1fr)]"} lg:rounded-xl lg:border lg:border-[#e1e7f0]`}>
        <aside className={`hidden border-r-2 border-[#bdcbe0] bg-[#f4f7fc] shadow-[2px_0_10px_rgba(15,23,42,0.05)] lg:flex lg:flex-col ${sidebarCollapsed ? "items-center" : ""}`}><div className={`flex w-full items-center ${sidebarCollapsed ? "justify-end px-4 py-4" : "justify-between px-6 py-6"}`}>{!sidebarCollapsed && <SarmadLogo variant="light" />}<TeacherSidebarControl collapsed={sidebarCollapsed} onClick={toggleSidebar} /></div>{!sidebarCollapsed && <p className="px-7 pb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8491a7]">Teacher workspace</p>}<nav aria-label="Teacher navigation" className={`grid w-full gap-1 ${sidebarCollapsed ? "px-2" : "px-3"}`}>{workspaceLinks.map(({ label, href, icon: Icon }) => <Link key={label} href={href} title={sidebarCollapsed ? label : undefined} aria-label={sidebarCollapsed ? label : undefined} aria-current={label === "Progress & results" ? "page" : undefined} className={`flex min-h-11 items-center ${sidebarCollapsed ? "justify-center px-1" : "gap-3 px-3"} rounded-md text-sm ${label === "Progress & results" ? "bg-[#eef0ff] font-semibold text-[#373dbb]" : "text-[#53627a] hover:bg-[#f6f7fb] hover:text-[#373dbb]"}`}><Icon className="h-[18px] w-[18px] shrink-0" />{!sidebarCollapsed && label}</Link>)}</nav><div className={`mt-auto w-full border-t border-[#d2dceb] py-4 ${sidebarCollapsed ? "px-2" : "px-5"}`}><div className={`flex items-center ${sidebarCollapsed ? "justify-center" : "gap-3"}`}><span title={sidebarCollapsed ? displayName : undefined} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#eef0ff] text-sm font-semibold text-[#373dbb]">{initials}</span>{!sidebarCollapsed && <span className="min-w-0"><span className="block truncate text-sm font-semibold text-[#162033]">{displayName}</span><span className="block text-xs text-[#718096]">Teacher</span><WorkspaceLogoutButton compact /></span>}</div></div></aside>

        <div className="min-w-0">
          <div className="flex flex-col px-4 py-5 sm:px-7 sm:py-7">
            <section className="order-1 mb-5 flex flex-wrap items-end justify-between gap-4 border-b border-[#e5eaf2] pb-5"><div><p className="text-xs font-semibold uppercase text-[#373dbb]">Teaching · Learner outcomes</p><h1 className="mt-1 text-xl font-semibold leading-tight text-[#101a2e]">Progress &amp; results</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-[#65748b]">Review shared lesson completions and quiz attempts across your learners.</p></div><div className="flex items-end gap-2"><button type="button" onClick={() => setFollowUpOpen(true)} aria-label={`Open needs follow-up list (${needsSupport.length})`} aria-haspopup="dialog" title="Needs follow-up" className="relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#f2d9ac] bg-[#fffaf0] text-[#a86d14] transition hover:bg-[#fff1d5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d9a84d] focus-visible:ring-offset-2"><CircleAlert className="h-[18px] w-[18px]" aria-hidden="true" />{needsSupport.length > 0 && <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-[#bd7620] px-1 text-[9px] font-bold text-white">{needsSupport.length}</span>}</button><label className="block min-w-[190px] text-xs font-semibold text-[#53627a]">Course<select value={courseId} onChange={(event) => setCourseId(event.target.value)} className="mt-1.5 h-10 w-full rounded-md border border-[#cfd8e6] bg-white px-3 text-sm text-[#172033] outline-none focus:border-[#6d75d3] focus:ring-2 focus:ring-[#eef0ff]"><option value="all">All courses</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.name.replaceAll("_", " ")}</option>)}</select></label></div></section>

            <div role="note" className="order-2 mb-4 flex items-start gap-2 rounded-md border border-[#dbe3ef] bg-[#f8faff] px-3.5 py-3 text-xs text-[#53627a]"><RefreshCw className="mt-0.5 h-4 w-4 shrink-0 text-[#607b9f]" /><span><strong className="font-semibold text-[#172033]">Shared learner data.</strong> This view refreshes from the server when opened, focused, and every 30 seconds.</span></div>

            <section aria-label="Learner outcome summary" className="order-3 mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              <Metric icon={Users} label="Learners seen" value={learnerCount} detail="This browser only" tone="indigo" />
              <Metric icon={CheckCircle2} label="Lessons completed" value={completions.length} detail="Unique learner lessons" tone="teal" />
              <Metric icon={BookOpen} label="Quiz attempts" value={attempts.length} detail="Authored lesson quizzes" tone="blue" />
              <Metric icon={BarChart3} label="Average score" value={averageScore === null ? "—" : `${averageScore}%`} detail={`${needsSupport.length} latest quiz results below pass`} tone="amber" />
            </section>

            <section className="order-5 mb-5 overflow-hidden rounded-lg border border-[#dbe3ef] bg-white"><div className="border-b border-[#e7ebf2] bg-[#f8faff] px-4 py-3"><h2 className="text-sm font-semibold text-[#172033]">Course coverage</h2><p className="mt-0.5 text-xs text-[#718096]">Completed lessons and latest quiz scores by lesson.</p></div><div className="max-h-[390px] overflow-y-auto divide-y divide-[#edf0f5]">{lessons.filter((lesson) => courseId === "all" || lesson.category_id === courseId).map((lesson) => { const done = new Set(completions.filter((record) => record.courseId === lesson.category_id && record.lessonSlug === lesson.slug).map((record) => record.learnerId)).size; const lessonAttempts = attempts.filter((record) => record.courseId === lesson.category_id && record.lessonSlug === lesson.slug); const avg = lessonAttempts.length ? Math.round(lessonAttempts.reduce((sum, record) => sum + record.score, 0) / lessonAttempts.length) : null; return <div key={lesson.id} className="flex items-center gap-3 px-4 py-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-[#eef0ff] text-[#373dbb]"><BookOpen className="h-4 w-4" /></span><span className="min-w-0 flex-1"><span className="block truncate text-xs font-medium text-[#172033]">{lesson.title}</span><span className="block truncate text-[10px] text-[#718096]">{lesson.group}</span></span><span className="text-right text-[10px] text-[#53627a]">{done} complete<br />{avg === null ? "No quiz" : `${avg}% avg`}</span></div>; })}</div></section>

            <section className="order-4 mb-5 overflow-hidden rounded-lg border border-[#dbe3ef] bg-white"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e7ebf2] bg-[#f8faff] px-4 py-3"><div><h2 className="text-sm font-semibold text-[#172033]">Recent learning activity</h2><p className="mt-0.5 text-xs text-[#718096]">Latest shared lesson completion and quiz events.</p></div><label className="relative min-w-[220px] flex-1 sm:max-w-xs"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8794aa]" /><input value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search learner activity" placeholder="Search learners or lessons" className="h-9 w-full rounded-md border border-[#d5dced] pl-9 pr-3 text-xs outline-none focus:border-[#6d75d3]" /></label></div>
              {filteredActivity.length ? <div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-xs"><thead className="bg-[#edf2fb] text-[10px] font-semibold uppercase text-[#526b8b]"><tr><th className="px-4 py-2.5">Learner</th><th className="px-4 py-2.5">Activity</th><th className="px-4 py-2.5">Course / lesson</th><th className="px-4 py-2.5">When</th><th className="px-4 py-2.5">Result</th></tr></thead><tbody className="divide-y divide-[#edf0f5]">{filteredActivity.map((record) => <tr key={record.id} className="bg-white hover:bg-[#fafbff]"><td className="px-4 py-3 font-medium text-[#172033]">{record.learnerName}</td><td className="px-4 py-3 text-[#53627a]">{record.kind === "lesson-completed" ? "Lesson completed" : record.assessmentTitle}</td><td className="px-4 py-3"><span className="block text-[#172033]">{record.courseName}</span><span className="mt-0.5 block text-[10px] text-[#718096]">{record.lessonTitle}</span></td><td className="whitespace-nowrap px-4 py-3 text-[#65748b]">{new Date(record.occurredAt).toLocaleString()}</td><td className="px-4 py-3">{record.kind === "lesson-completed" ? <span className="inline-flex items-center gap-1 text-emerald-700"><CheckCircle2 className="h-3.5 w-3.5" />Complete</span> : <span className={`font-semibold ${record.passed ? "text-emerald-700" : "text-rose-700"}`}>{record.score}% · {record.passed ? "Passed" : "Retry"}</span>}</td></tr>)}</tbody></table></div> : <EmptyState text={term ? "No activity matches your search." : "No local learning activity yet. Student completions and authored quiz attempts will appear here."} />}
            </section>
            <div className="order-6 mt-4 flex justify-end"><Link href="/dashboard/teacher/curriculum" className="inline-flex items-center gap-1 text-xs font-semibold text-[#373dbb] hover:underline">Manage course sequence<ArrowRight className="h-3.5 w-3.5" /></Link></div>
          </div>
        </div>
      </div>
      {followUpOpen && <div className="fixed inset-0 z-[80] grid place-items-center overflow-y-auto bg-[#101a2e]/45 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setFollowUpOpen(false); }}><section role="dialog" aria-modal="true" aria-labelledby="needs-follow-up-title" className="my-4 max-h-[min(720px,90vh)] w-full max-w-xl overflow-hidden rounded-xl border border-[#dbe3ef] bg-white shadow-2xl"><header className="flex items-start justify-between gap-3 border-b border-[#e7ebf2] bg-[#fffaf0] px-5 py-4"><div className="flex items-start gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-[#fff0d6] text-[#a86d14]"><CircleAlert className="h-5 w-5" /></span><div><h2 id="needs-follow-up-title" className="text-sm font-semibold text-[#172033]">Needs follow-up</h2><p className="mt-1 text-xs text-[#718096]">Learners whose latest quiz attempt was below its pass score.</p></div></div><button type="button" onClick={() => setFollowUpOpen(false)} aria-label="Close needs follow-up" className="grid h-8 w-8 place-items-center rounded-md text-[#65748b] hover:bg-white"><span aria-hidden="true">×</span></button></header><div className="max-h-[calc(min(720px,90vh)-74px)] overflow-y-auto">{filteredNeedsSupport.length ? <ul className="divide-y divide-[#edf0f5]">{filteredNeedsSupport.map((attempt) => <li key={attempt.id} className="flex flex-wrap items-center gap-3 px-5 py-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#fff2dc] text-xs font-semibold text-[#9a671c]">{attempt.learnerName.split(/[\s@]/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("")}</span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-[#172033]">{attempt.learnerName}</span><span className="block truncate text-xs text-[#718096]">{attempt.courseName} · {attempt.assessmentTitle}</span></span><span className="text-right"><span className="block text-sm font-semibold text-rose-700">{attempt.score}%</span><span className="text-[10px] text-[#718096]">Pass: {attempt.passScore}%</span></span></li>)}</ul> : <EmptyState text={search ? "No matching follow-up records." : "No learners need follow-up yet."} />}</div></section></div>}
    </main>
  );
}

function Metric({ icon: Icon, label, value, detail, tone }: { icon: typeof Users; label: string; value: number | string; detail: string; tone: "indigo" | "teal" | "blue" | "amber" }) {
  const tones = { indigo: "border-indigo-200/80 bg-indigo-50/55 text-indigo-700", teal: "border-teal-200/80 bg-teal-50/55 text-teal-700", blue: "border-blue-200/80 bg-blue-50/55 text-blue-700", amber: "border-amber-200/80 bg-amber-50/55 text-amber-800" };
  return <article className={`flex min-h-[98px] items-center gap-3 rounded-lg border px-4 py-3 shadow-sm ${tones[tone]}`}><span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-white/80"><Icon className="h-5 w-5" /></span><span className="min-w-0"><span className="block text-xs text-[#65748b]">{label}</span><span className="mt-1 block text-2xl font-semibold leading-none text-[#172033]">{typeof value === "number" ? value.toLocaleString() : value}</span><span className="mt-1.5 block truncate text-[10px] text-[#718096]">{detail}</span></span></article>;
}

function EmptyState({ text }: { text: string }) {
  return <div className="px-5 py-7 text-center"><CircleAlert className="mx-auto h-5 w-5 text-[#8794aa]" /><p className="mt-2 text-xs text-[#65748b]">{text}</p></div>;
}
