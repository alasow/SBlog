"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, CalendarClock, CheckCircle2, CircleAlert, ClipboardList, ExternalLink, FileText, ListChecks, Send, Timer, X } from "lucide-react";
import WorkspaceLogoutButton from "@/components/WorkspaceLogoutButton";
import { assignmentsUpdatedEvent, fetchServerAssignments, readAssignments, saveServerAssignment, submitAssignment, syncLocalAssignments, type LocalAssignment } from "@/lib/assignments";
import { fetchServerLearningProgress, learningProgressUpdatedEvent, readLearningProgress, syncLocalLearningProgress, type LearningProgressRecord } from "@/lib/learning-progress";
import { StudentSidebarToggle, studentWorkspaceNavigation, useStudentSidebarCollapsed } from "@/components/StudentWorkspaceShell";
import StudentWorkspaceChrome from "@/components/StudentWorkspaceChrome";

type Filter = "all" | LocalAssignment["kind"];

function readableDate(value?: string) {
  if (!value) return "No due date";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "No due date" : date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export default function StudentAssignmentsWorkspace({ learnerId, displayName }: { learnerId: string; displayName: string }) {
  const [assignments, setAssignments] = useState<LocalAssignment[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [response, setResponse] = useState("");
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [progressRecords, setProgressRecords] = useState<LearningProgressRecord[]>([]);
  const { collapsed: sidebarCollapsed, toggle: toggleSidebar } = useStudentSidebarCollapsed();
  const initials = displayName.split(/[\s@]/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("");

  useEffect(() => {
    const sync = () => setAssignments(readAssignments());
    const refreshShared = () => { void fetchServerAssignments().then(setAssignments).catch(() => undefined); };
    sync();
    void syncLocalAssignments("student", learnerId).then(setAssignments).catch(() => setNotice("Could not connect to shared coursework. Check your connection and refresh."));
    window.addEventListener(assignmentsUpdatedEvent, sync);
    window.addEventListener("storage", sync);
    window.addEventListener("focus", refreshShared);
    const timer = window.setInterval(refreshShared, 30000);
    return () => { window.clearInterval(timer); window.removeEventListener("focus", refreshShared); window.removeEventListener(assignmentsUpdatedEvent, sync); window.removeEventListener("storage", sync); };
  }, [learnerId]);

  useEffect(() => {
    const sync = () => setProgressRecords(readLearningProgress());
    const refreshShared = () => { void fetchServerLearningProgress().then(setProgressRecords).catch(() => undefined); };
    sync();
    void syncLocalLearningProgress(learnerId).then(setProgressRecords).catch(() => fetchServerLearningProgress().then(setProgressRecords).catch(() => undefined));
    window.addEventListener(learningProgressUpdatedEvent, sync);
    window.addEventListener("storage", sync);
    window.addEventListener("focus", refreshShared);
    const timer = window.setInterval(refreshShared, 30000);
    return () => { window.clearInterval(timer); window.removeEventListener("focus", refreshShared); window.removeEventListener(learningProgressUpdatedEvent, sync); window.removeEventListener("storage", sync); };
  }, [learnerId]);

  const available = useMemo(() => assignments
    .filter((assignment) => filter === "all" || assignment.kind === filter)
    .slice()
    .sort((a, b) => (a.dueAt ? Date.parse(a.dueAt) : Number.MAX_SAFE_INTEGER) - (b.dueAt ? Date.parse(b.dueAt) : Number.MAX_SAFE_INTEGER)), [assignments, filter]);
  const courseGroups = useMemo(() => {
    const groups = new Map<string, { id: string; name: string; items: LocalAssignment[] }>();
    for (const item of available) {
      const id = item.courseId || item.courseName;
      const group = groups.get(id) ?? { id, name: item.courseName, items: [] };
      group.items.push(item);
      groups.set(id, group);
    }
    return [...groups.values()];
  }, [available]);
  const selectedCourse = courseGroups.find((course) => course.id === selectedCourseId);
  const courseAssignments = selectedCourse?.items ?? [];
  const selected = courseAssignments.find((item) => item.id === selectedId) ?? courseAssignments[0];
  const submission = selected?.kind === "homework" ? selected.submissions.find((item) => item.learnerId === learnerId) : undefined;
  const quizAttempts = progressRecords.filter((item): item is Extract<LearningProgressRecord, { kind: "quiz-attempt" }> => item.kind === "quiz-attempt" && item.learnerId === learnerId);
  const quizAttempt = selected?.kind === "quiz" ? quizAttempts.filter((item) => item.courseId === selected.courseId && item.lessonSlug === selected.lessonSlug).sort((a, b) => Date.parse(b.occurredAt) - Date.parse(a.occurredAt))[0] : undefined;
  const pendingCount = assignments.filter((item) => item.kind !== "material" && (item.kind === "homework" ? !item.submissions.some((entry) => entry.learnerId === learnerId) : !quizAttempts.some((record) => record.courseId === item.courseId && record.lessonSlug === item.lessonSlug))).length;
  useEffect(() => {
    setResponse(submission?.response ?? "");
  }, [selected?.id, submission?.submittedAt, submission?.response]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || selected.kind !== "homework" || !response.trim()) {
      setNotice("Write your response before submitting.");
      return;
    }
    const submission = { learnerId, learnerName: displayName, response: response.trim(), submittedAt: new Date().toISOString() };
    try {
      await saveServerAssignment("submit", { assignmentId: selected.id, response: submission.response });
      submitAssignment(selected.id, submission);
      setAssignments(await fetchServerAssignments());
      setNotice("Your homework was submitted and saved to your account.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not submit your homework.");
    }
  }

  const typeLabel = (kind: LocalAssignment["kind"]) => kind === "homework" ? "Homework" : kind === "quiz" ? "Quiz" : "Material";
  const isLate = (assignment: LocalAssignment, submittedAt?: string) => Boolean(assignment.dueAt && Date.parse(submittedAt ?? new Date().toISOString()) > Date.parse(assignment.dueAt));
  const stateLabel = (assignment: LocalAssignment) => assignment.kind === "homework"
    ? assignment.submissions.some((item) => item.learnerId === learnerId) ? "Submitted" : assignment.dueAt && Date.now() > Date.parse(assignment.dueAt) ? "Past due" : "To do"
    : assignment.kind === "quiz"
      ? quizAttempts.some((item) => item.courseId === assignment.courseId && item.lessonSlug === assignment.lessonSlug) ? "Attempted" : "Start quiz"
      : "Resource";

  return <main className="min-h-screen bg-[#f5f7fc] text-[#0f172a]">
    <StudentWorkspaceChrome displayName={displayName} current="Coursework" />
    <div className={`mx-auto max-w-[1600px] bg-white lg:mx-5 lg:mb-5 lg:grid ${sidebarCollapsed ? "lg:grid-cols-[68px_minmax(0,1fr)]" : "lg:grid-cols-[255px_minmax(0,1fr)]"} lg:overflow-hidden lg:rounded-xl lg:border lg:border-[#dce9e5]`}>
      <aside className={`hidden border-r-2 border-[#c5ddd6] bg-[#eef7f4] shadow-[2px_0_10px_rgba(17,94,89,0.05)] lg:flex lg:flex-col ${sidebarCollapsed ? "items-center" : ""}`}><div className={`relative flex min-h-[70px] w-full items-center ${sidebarCollapsed ? "justify-center" : "justify-between px-5"}`}>{!sidebarCollapsed && <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#648078]">Learning space</span>}<StudentSidebarToggle collapsed={sidebarCollapsed} onClick={toggleSidebar} /></div>{!sidebarCollapsed && <p className="px-7 pb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#648078]">Student workspace</p>}<StudentNav active="Coursework" collapsed={sidebarCollapsed} /><div className={`mt-auto border-t border-[#d4e5df] py-4 ${sidebarCollapsed ? "px-2" : "px-5"}`}><div className={`flex items-center ${sidebarCollapsed ? "justify-center" : "gap-3"}`}><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#dcefe9] text-sm font-semibold text-[#087f76]">{initials}</span>{!sidebarCollapsed && <span className="min-w-0"><span className="block truncate text-sm font-semibold">{displayName}</span><span className="block text-xs text-[#648078]">Student</span><WorkspaceLogoutButton compact /></span>}</div></div></aside>
      <div className="min-w-0"><div className="px-4 py-5 sm:px-7 sm:py-7">
        <section className="mb-5 flex flex-wrap items-end justify-between gap-4 border-b border-[#e5eaf2] pb-5"><div><p className="text-xs font-semibold uppercase text-[#373dbb]">Your coursework</p><h1 className="mt-1 text-2xl font-semibold text-[#101a2e]">Assignments &amp; resources</h1><p className="mt-1 text-sm text-[#65748b]">Submit homework, launch lesson quizzes, and open shared materials.</p></div><span className="inline-flex items-center gap-2 rounded-md bg-[#fff5e7] px-3 py-2 text-xs font-semibold text-[#936016]"><Timer className="h-4 w-4" />{pendingCount} to do</span></section>
        <div className="mb-5 flex items-start gap-3 rounded-lg border border-[#dbe5f5] bg-[#f3f7ff] px-4 py-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-white text-[#526ca3]"><ClipboardList className="h-[18px] w-[18px]" /></span><p className="text-xs leading-5 text-[#53627a]"><strong className="font-semibold text-[#172033]">Shared coursework.</strong> Items, submissions, and quiz results sync to your account and are available across browsers.</p></div>
        {notice && <div role="status" className="mb-4 flex items-center justify-between rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">{notice}<button onClick={() => setNotice("")} aria-label="Dismiss notification"><X className="h-4 w-4" /></button></div>}
        <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="Filter coursework">{([{ id: "all", label: "All items" }, { id: "homework", label: "Homework" }, { id: "quiz", label: "Quizzes" }, { id: "material", label: "Materials" }] as const).map((item) => <button key={item.id} type="button" aria-pressed={filter === item.id} onClick={() => { setFilter(item.id); setSelectedId(""); setSelectedCourseId(""); }} className={`min-h-8 rounded-md border px-3 text-xs font-medium transition ${filter === item.id ? "border-[#373dbb] bg-[#373dbb] text-white" : "border-[#d5dced] bg-white text-[#53627a] hover:bg-[#f7f8fc]"}`}>{item.label}</button>)}</div>
        {selectedCourse ? <>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><p className="text-[10px] font-semibold uppercase tracking-wide text-[#373dbb]">Selected course</p><h2 className="mt-1 text-lg font-semibold text-[#172033]">{selectedCourse.name}</h2><p className="mt-1 text-xs text-[#65748b]">{courseAssignments.length} coursework item{courseAssignments.length === 1 ? "" : "s"}</p></div><button type="button" onClick={() => { setSelectedCourseId(""); setSelectedId(""); }} className="inline-flex min-h-9 items-center gap-2 rounded-md border border-[#d5dced] bg-white px-3 text-xs font-semibold text-[#53627a] hover:border-[#aab2ef] hover:text-[#373dbb]"><ArrowRight className="h-4 w-4 rotate-180" aria-hidden="true" />Back to courses</button></div>
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(280px,0.78fr)_minmax(0,1.35fr)]">
          <section className="overflow-hidden rounded-lg border border-[#dbe3ef] bg-white"><div className="border-b border-[#e7ebf2] bg-[#f8faff] px-4 py-3"><h2 className="text-sm font-semibold text-[#172033]">Coursework list</h2><p className="mt-0.5 text-[11px] text-[#718096]">{courseAssignments.length} item{courseAssignments.length === 1 ? "" : "s"}</p></div><ul className="divide-y divide-[#edf0f5]">{courseAssignments.map((assignment) => { const state = stateLabel(assignment); const active = selected?.id === assignment.id; return <li key={assignment.id}><button onClick={() => { setSelectedId(assignment.id); setNotice(""); }} className={`w-full px-4 py-3 text-left transition hover:bg-[#f8faff] ${active ? "bg-[#f2f4ff]" : "bg-white"}`}><span className="flex items-start justify-between gap-2"><span className="min-w-0"><span className="block truncate text-sm font-semibold text-[#172033]">{assignment.title}</span><span className="mt-1 block truncate text-xs text-[#65748b]">{assignment.lessonTitle}</span></span><span className={`shrink-0 rounded-md px-2 py-1 text-[10px] font-semibold ${assignment.kind === "material" ? "bg-emerald-50 text-emerald-700" : assignment.kind === "quiz" ? "bg-[#edf2fb] text-[#526b8b]" : state === "Submitted" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}>{typeLabel(assignment.kind)}</span></span><span className="mt-2 flex items-center gap-1.5 text-[10px] text-[#718096]"><CalendarClock className="h-3.5 w-3.5" />{assignment.dueAt ? `Due ${readableDate(assignment.dueAt)}` : "Shared course resource"}<span className="ml-auto">{state}</span></span></button></li>; })}</ul></section>
          {selected && <section className="overflow-hidden rounded-lg border border-[#dbe3ef] bg-white"><div className="border-b border-[#e7ebf2] bg-[#f8faff] px-4 py-4 sm:px-5"><p className="text-[10px] font-semibold uppercase tracking-wide text-[#373dbb]">{selected.courseName} · {selected.lessonTitle}</p><div className="mt-1 flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-semibold text-[#172033]">{selected.title}</h2><p className="mt-1 text-xs text-[#65748b]">{selected.dueAt ? `Due ${readableDate(selected.dueAt)}${selected.points ? ` · Worth ${selected.points} points` : ""}` : "Course resource"}</p></div><span className="rounded-md bg-[#edf2fb] px-2.5 py-1 text-[10px] font-semibold text-[#526b8b]">{typeLabel(selected.kind)}</span></div></div>
            <div className="border-b border-[#edf0f5] px-4 py-4 sm:px-5"><h3 className="text-xs font-semibold text-[#172033]">{selected.kind === "material" ? "About this material" : selected.kind === "quiz" ? "Quiz instructions" : "Homework instructions"}</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#53627a]">{selected.instructions}</p>{selected.kind === "material" && selected.resourceUrl && <a href={selected.resourceUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-9 items-center gap-2 rounded-md border border-[#cfd6ea] px-3 text-xs font-semibold text-[#373dbb] hover:bg-[#f5f6ff]"><FileText className="h-4 w-4" />Open material<ExternalLink className="h-3.5 w-3.5" /></a>}{selected.kind === "quiz" && <Link href={`/lessons/${selected.courseId}/${selected.lessonSlug}`} className="mt-3 inline-flex min-h-9 items-center gap-2 rounded-md bg-[#373dbb] px-3.5 text-xs font-semibold text-white hover:bg-[#2e34a4]"><ListChecks className="h-4 w-4" />{quizAttempt ? `Review quiz · latest ${quizAttempt.score}%` : "Open lesson quiz"}<ArrowRight className="h-3.5 w-3.5" /></Link>}</div>
            {selected.kind === "homework" ? <><form onSubmit={submit} className="p-4 sm:p-5"><div className="mb-2 flex flex-wrap items-center justify-between gap-2"><label htmlFor="assignment-response" className="text-xs font-semibold text-[#172033]">Your response</label>{submission && <span className="text-[10px] text-[#718096]">Last submitted {readableDate(submission.submittedAt)}{isLate(selected, submission.submittedAt) ? " · Late" : ""}</span>}</div><textarea id="assignment-response" value={response} onChange={(event) => setResponse(event.target.value)} required maxLength={10000} rows={8} placeholder="Write your answer here. You can revise and submit again." className="w-full resize-y rounded-md border border-[#d5dced] p-3 text-sm leading-6 text-[#172033] outline-none transition focus:border-[#6d75d3] focus:ring-2 focus:ring-[#373dbb]/10" /><div className="mt-3 flex flex-wrap items-center justify-between gap-3"><p className="inline-flex items-center gap-1.5 text-[10px] text-[#718096]"><CircleAlert className="h-3.5 w-3.5" />Text submission only in this preview</p><button type="submit" disabled={!response.trim()} className="inline-flex min-h-9 items-center gap-2 rounded-md bg-[#373dbb] px-4 text-xs font-semibold text-white hover:bg-[#2e34a4] disabled:cursor-not-allowed disabled:opacity-50"><Send className="h-3.5 w-3.5" />{submission ? "Update submission" : "Submit homework"}<ArrowRight className="h-3.5 w-3.5" /></button></div></form>{submission?.feedback && <div className="border-t border-[#edf0f5] bg-[#f0f8f5] px-4 py-4 sm:px-5"><h3 className="flex items-center gap-2 text-xs font-semibold text-[#276b57]"><CheckCircle2 className="h-4 w-4" />Teacher feedback</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#42665c]">{submission.feedback}</p></div>}</> : selected.kind === "quiz" ? <div className="px-4 py-4 sm:px-5"><p className="rounded-md border border-[#dbe5f5] bg-[#f3f7ff] px-3 py-3 text-xs leading-5 text-[#53627a]">{quizAttempt ? `Latest score: ${quizAttempt.score}% · ${quizAttempt.passed ? "Passed" : "Try again to improve"}.` : "Your quiz score will appear here after you finish the lesson quiz."} Quiz results are also available on your teacher’s Progress &amp; results page when using this same browser.</p></div> : <div className="px-4 py-4 sm:px-5"><p className="text-xs leading-5 text-[#718096]">Shared by your teacher for this course. Open the link above to view the slides, PDF, code, or other resource.</p></div>}
          </section>}
        </div>
        </> : available.length ? <section aria-label="Courses with coursework">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-sm font-semibold text-[#172033]">Courses with coursework</h2><p className="mt-1 text-xs text-[#718096]">Choose a course to see its assignments, quizzes, and materials.</p></div><span className="text-xs text-[#65748b]">{courseGroups.length} {courseGroups.length === 1 ? "course" : "courses"}</span></div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{courseGroups.map((course) => <button key={course.id} type="button" onClick={() => { setSelectedCourseId(course.id); setSelectedId(""); }} className="group flex min-h-[116px] items-center gap-3 rounded-lg border border-[#dbe3ef] bg-white p-3.5 text-left shadow-sm transition hover:border-[#aab2ef] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb] focus-visible:ring-offset-2"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-[#eef0ff] text-[#373dbb]"><ClipboardList className="h-4 w-4" aria-hidden="true" /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-[#172033]">{course.name}</span><span className="mt-1 block text-xs text-[#65748b]">{course.items.length} item{course.items.length === 1 ? "" : "s"} · {[...new Set(course.items.map((item) => typeLabel(item.kind)))].join(", ")}</span><span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#373dbb]">View coursework<ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" aria-hidden="true" /></span></span></button>)}</div>
        </section> : <section className="grid min-h-[340px] place-items-center rounded-lg border border-dashed border-[#d5dced] bg-white p-6 text-center"><div><span className="mx-auto grid h-12 w-12 place-items-center rounded-lg bg-[#f1f3ff] text-[#373dbb]"><ClipboardList className="h-6 w-6" /></span><h2 className="mt-3 text-sm font-semibold text-[#172033]">No items in this view</h2><p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-[#718096]">{filter === "all" ? "When your teacher publishes homework, quizzes, or course materials, they will appear here." : `Your teacher has not shared any ${filter} items yet.`}</p></div></section>}
      </div></div>
    </div>
  </main>;
}

function StudentNav({ active, mobile = false, collapsed = false }: { active: string; mobile?: boolean; collapsed?: boolean }) {
  return <nav aria-label="Student navigation" className={mobile ? "flex gap-1 overflow-x-auto lg:hidden" : `grid w-full gap-1 ${collapsed ? "px-2" : "px-3"}`}>{studentWorkspaceNavigation.map(({ label, href, icon: Icon }) => <Link key={label} href={href} title={!mobile && collapsed ? label : undefined} aria-label={!mobile && collapsed ? label : undefined} aria-current={label === active ? "page" : undefined} className={mobile ? `inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md px-2.5 text-xs font-medium ${label === active ? "bg-[#e5f3ef] text-[#087f76]" : "text-[#526a65] hover:bg-[#f1f8f6]"}` : `flex min-h-11 items-center rounded-md text-sm ${collapsed ? "justify-center px-1" : "gap-3 px-3"} ${label === active ? "bg-[#dcefe9] font-semibold text-[#087f76]" : "text-[#4c6861] hover:bg-[#e4f2ee] hover:text-[#087f76]"}`}><Icon className={mobile ? "h-4 w-4" : "h-[18px] w-[18px]"} />{!(collapsed && !mobile) && label}</Link>)}</nav>;
}
