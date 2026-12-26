"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowRight, BookOpen, CalendarDays, Check, ClipboardList, FilePlus2, Layers3, LibraryBig, MessageSquareText, PlayCircle, Users, X, FileText, ListChecks } from "lucide-react";
import SarmadLogo from "@/components/SarmadLogo";
import WorkspaceLogoutButton from "@/components/WorkspaceLogoutButton";
import TeacherWorkspaceChrome from "@/components/TeacherWorkspaceChrome";
import TeacherSidebarControl, { useTeacherSidebarCollapsed } from "@/components/TeacherSidebarControl";
import { assignmentsUpdatedEvent, createAssignment, fetchServerAssignments, readAssignments, reviewAssignment, saveServerAssignment, syncLocalAssignments, type LocalAssignment } from "@/lib/assignments";

type Course = { id: string; name: string; slug: string };
type Lesson = { id: string; title: string; slug: string; category_id: string; group: string; order: number };

function courseKey(value: string) {
  return value.trim().toLowerCase().replace(/[_\s]+/g, "-").replace(/[^a-z0-9-]/g, "").replace(/-+/g, "-").replace(/^-|-$/g, "");
}

function belongsToCourse(assignment: LocalAssignment, course: Course) {
  const courseKeys = [course.id, course.slug, course.name].map(courseKey);
  return [assignment.courseId, assignment.courseName].some((value) => courseKeys.includes(courseKey(value)));
}

const nav = [
  { label: "Overview", href: "/dashboard/teacher", icon: Activity },
  { label: "Lesson builder", href: "/dashboard/teacher/lesson-builder", icon: FilePlus2 },
  { label: "Curriculum", href: "/dashboard/teacher/curriculum", icon: Layers3 },
  { label: "Coursework", href: "/dashboard/teacher/assignments", icon: ClipboardList },
  { label: "Progress & results", href: "/dashboard/teacher/progress", icon: Users },
  { label: "Course catalog", href: "/courses", icon: LibraryBig },
  { label: "Learner preview", href: "/lessons", icon: PlayCircle },
];

function dateLabel(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "No due date" : date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export default function TeacherAssignmentsWorkspace({ courses, lessons, teacherId, displayName }: { courses: Course[]; lessons: Lesson[]; teacherId: string; displayName: string }) {
  const [assignments, setAssignments] = useState<LocalAssignment[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [activeCourseId, setActiveCourseId] = useState("");
  const [activityFilter, setActivityFilter] = useState<"all" | LocalAssignment["kind"]>("all");
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [kind, setKind] = useState<LocalAssignment["kind"]>("homework");
  const [courseId, setCourseId] = useState(courses[0]?.id ?? "");
  const [lessonSlug, setLessonSlug] = useState(lessons.find((lesson) => lesson.category_id === courses[0]?.id)?.slug ?? "");
  const [notice, setNotice] = useState("");
  const [feedbackDrafts, setFeedbackDrafts] = useState<Record<string, string>>({});
  const { collapsed: sidebarCollapsed, toggle: toggleSidebar } = useTeacherSidebarCollapsed();
  const courseLessons = useMemo(() => lessons.filter((lesson) => lesson.category_id === courseId).sort((a, b) => a.order - b.order), [lessons, courseId]);
  const activeCourse = courses.find((course) => course.id === activeCourseId);
  const courseActivities = activeCourse ? assignments.filter((assignment) => belongsToCourse(assignment, activeCourse)) : [];
  const visible = courseActivities.filter((assignment) => (activityFilter === "all" || assignment.kind === activityFilter) && [assignment.title, assignment.courseName, assignment.lessonTitle].some((value) => value.toLowerCase().includes(search.toLowerCase())));
  const selected = visible.find((assignment) => assignment.id === selectedId) ?? visible[0];
  const summaryAssignments = activeCourseId ? courseActivities : assignments;
  const submissions = summaryAssignments.filter((assignment) => assignment.kind === "homework").reduce((count, assignment) => count + assignment.submissions.length, 0);
  const reviewed = selected?.submissions.filter((item) => item.reviewedAt).length ?? 0;
  const materialCount = summaryAssignments.filter((assignment) => assignment.kind === "material").length;
  const quizCount = summaryAssignments.filter((assignment) => assignment.kind === "quiz").length;
  const initials = displayName.split(/[\s@]/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("");

  useEffect(() => {
    const sync = () => setAssignments(readAssignments());
    const refreshShared = () => {
      void fetchServerAssignments().then((shared) => {
        const localOnly = readAssignments().filter((item) => item.teacherId === teacherId && !shared.some((remote) => remote.id === item.id));
        setAssignments([...shared, ...localOnly]);
      }).catch(() => undefined);
    };
    sync();
    void syncLocalAssignments("teacher", teacherId).then(setAssignments).catch(() => setNotice("Shared storage is unavailable. Changes will remain on this device until the server is reachable."));
    window.addEventListener(assignmentsUpdatedEvent, sync);
    window.addEventListener("storage", sync);
    window.addEventListener("focus", refreshShared);
    const timer = window.setInterval(refreshShared, 30000);
    return () => { window.clearInterval(timer); window.removeEventListener("focus", refreshShared); window.removeEventListener(assignmentsUpdatedEvent, sync); window.removeEventListener("storage", sync); };
  }, [teacherId]);

  function startCreate() {
    const targetCourseId = activeCourseId || courses[0]?.id || "";
    if (targetCourseId) {
      setCourseId(targetCourseId);
      setLessonSlug(lessons.find((lesson) => lesson.category_id === targetCourseId)?.slug ?? "");
    }
    setNotice("");
    setShowCreate(true);
  }

  async function publish(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const course = courses.find((item) => item.id === courseId);
    const lesson = courseLessons.find((item) => item.slug === lessonSlug);
    const title = String(form.get("title") ?? "").trim();
    const instructions = String(form.get("instructions") ?? "").trim();
    const dueValue = String(form.get("dueAt") ?? "");
    const dueDate = dueValue ? new Date(dueValue) : null;
    const points = kind === "homework" ? Number(form.get("points")) : undefined;
    const resourceUrl = kind === "material" ? String(form.get("resourceUrl") ?? "").trim() : undefined;
    let validResource = kind !== "material";
    if (resourceUrl) {
      try { const parsed = new URL(resourceUrl); validResource = parsed.protocol === "https:" || parsed.protocol === "http:"; } catch { validResource = false; }
    }
    if (!course || !lesson || !title || !instructions || !validResource ||
      (kind !== "material" && (!dueDate || Number.isNaN(dueDate.getTime()) || dueDate.getTime() < Date.now())) ||
      (kind === "homework" && (!Number.isFinite(points) || (points ?? 0) < 1 || (points ?? 0) > 1000))) {
      setNotice("Complete the required fields. Materials need a valid web link; tasks need a future due date.");
      return;
    }
    const assignment = createAssignment({ kind, teacherId, teacherName: displayName, title, instructions, courseId, courseName: course.name.replaceAll("_", " "), lessonSlug: lesson.slug, lessonTitle: lesson.title, ...(dueDate ? { dueAt: dueDate.toISOString() } : {}), ...(points ? { points } : {}), ...(resourceUrl ? { resourceUrl } : {}) });
    setActiveCourseId(courseId);
    setSelectedId(assignment.id);
    setShowCreate(false);
    event.currentTarget.reset();
    try {
      await saveServerAssignment("publish", { assignment });
      const shared = await fetchServerAssignments();
      setAssignments(shared);
      setNotice("Learning item published to your enrolled learners.");
    } catch (error) {
      setNotice(error instanceof Error ? `${error.message}. The draft remains saved on this device.` : "Could not sync this item yet; the draft remains on this device.");
    }
  }

  async function saveReview(assignmentId: string, learnerId: string) {
    const feedback = feedbackDrafts[`${assignmentId}:${learnerId}`]?.trim() ?? "";
    try {
      await saveServerAssignment("review", { assignmentId, learnerId, feedback });
      reviewAssignment(assignmentId, learnerId, feedback);
      setAssignments(await fetchServerAssignments());
      setNotice("Feedback saved for the learner.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not save feedback.");
    }
  }

  return <main className="min-h-screen bg-[#f5f7fc] text-[#0f172a]">
    <TeacherWorkspaceChrome displayName={displayName} current="Coursework" detail={activeCourse?.name.replaceAll("_", " ")} />
    <div className={`mx-auto min-h-[calc(100dvh-100px)] max-w-[1600px] bg-white lg:mx-5 lg:mb-5 lg:grid ${sidebarCollapsed ? "lg:grid-cols-[68px_minmax(0,1fr)]" : "lg:grid-cols-[255px_minmax(0,1fr)]"} lg:overflow-hidden lg:rounded-xl lg:border lg:border-[#e1e7f0]`}>
      <aside className={`hidden border-r-2 border-[#bdcbe0] bg-[#f4f7fc] shadow-[2px_0_10px_rgba(15,23,42,0.05)] lg:flex lg:flex-col ${sidebarCollapsed ? "items-center" : ""}`}><div className={`flex w-full items-center ${sidebarCollapsed ? "justify-end px-4 py-4" : "justify-between px-6 py-6"}`}>{!sidebarCollapsed && <SarmadLogo variant="light" />}<TeacherSidebarControl collapsed={sidebarCollapsed} onClick={toggleSidebar} /></div>{!sidebarCollapsed && <p className="px-7 pb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8491a7]">Teacher workspace</p>}<TeacherNav active="Coursework" collapsed={sidebarCollapsed} /><div className={`mt-auto w-full border-t border-[#d2dceb] py-4 ${sidebarCollapsed ? "px-2" : "px-5"}`}><div className="flex items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#eef0ff] text-xs font-semibold text-[#373dbb]">{initials}</span>{!sidebarCollapsed && <span className="min-w-0"><span className="block truncate text-sm font-semibold">{displayName}</span><span className="block text-xs text-[#718096]">Teacher</span><WorkspaceLogoutButton compact /></span>}</div></div></aside>
      <div className="min-w-0 bg-white"><div className="px-5 py-6 sm:px-8 sm:py-8">
        <section className="mb-4 flex flex-wrap items-end justify-between gap-4 border-b border-[#e5eaf2] pb-4"><div><p className="text-xs font-semibold uppercase text-[#373dbb]">Teaching tools</p><h1 className="mt-1 text-2xl font-semibold text-[#101a2e]">Coursework</h1><p className="mt-1 text-sm text-[#65748b]">Choose a course to organize assignments, quizzes, and learning materials.</p></div><button onClick={startCreate} className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#373dbb] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2e34a4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb] focus-visible:ring-offset-2"><FilePlus2 className="h-4 w-4" />Create activity</button></section>
        {notice && <div role="status" className="mb-4 flex items-center justify-between rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">{notice}<button onClick={() => setNotice("")} aria-label="Dismiss notification"><X className="h-4 w-4" /></button></div>}
        {activeCourseId && <section aria-label="Coursework summary" className="mb-5 grid gap-3 sm:grid-cols-3"><Metric icon={ClipboardList} label="Activities" value={summaryAssignments.length} tone="indigo" /><Metric icon={Users} label="Assignment submissions" value={submissions} tone="teal" /><Metric icon={Layers3} label="Learning resources" value={quizCount + materialCount} detail={`${quizCount} quizzes · ${materialCount} materials`} tone="blue" /></section>}
        {!activeCourseId ? <section aria-labelledby="coursework-courses-heading" className="mb-5"><div className="mb-3 flex items-end justify-between gap-3"><div><h2 id="coursework-courses-heading" className="text-base font-semibold text-[#172033]">Your courses</h2><p className="mt-1 text-xs text-[#718096]">Select a course to view and manage its activities.</p></div><span className="text-xs text-[#718096]">{courses.length} courses</span></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{courses.map((course) => { const items = assignments.filter((assignment) => belongsToCourse(assignment, course)); const courseLessonsCount = lessons.filter((lesson) => lesson.category_id === course.id).length; return <button key={course.id} type="button" onClick={() => { setActiveCourseId(course.id); setSelectedId(""); setSearch(""); setActivityFilter("all"); }} className="group flex min-h-28 items-center gap-3 rounded-lg border border-[#dbe3ef] bg-white p-4 text-left shadow-sm transition hover:border-[#aeb5ef] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb]"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-[#eef0ff] text-[#373dbb]"><BookOpen className="h-5 w-5" /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-[#172033]">{course.name.replaceAll("_", " ")}</span><span className="mt-1 block text-xs text-[#65748b]">{items.length} activities · {courseLessonsCount} lessons</span><span className="mt-2 flex flex-wrap gap-1.5">{(["homework", "quiz", "material"] as const).map((kind) => { const count = items.filter((item) => item.kind === kind).length; return count ? <span key={kind} className="rounded-full bg-[#f3f6fb] px-2 py-0.5 text-[10px] text-[#607087]">{kind === "homework" ? "Assignments" : kind === "quiz" ? "Quizzes" : "Materials"} {count}</span> : null; })}</span></span><ArrowRight className="h-4 w-4 shrink-0 text-[#8a96a8] transition group-hover:translate-x-0.5 group-hover:text-[#373dbb]" /></button>; })}</div>{!courses.length && <Empty text="No courses are available for coursework yet." />}</section> : <>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#dbe3ef] bg-white px-4 py-3"><div className="flex min-w-0 items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-[#eef0ff] text-[#373dbb]"><BookOpen className="h-[18px] w-[18px]" /></span><span className="min-w-0"><span className="block truncate text-sm font-semibold text-[#172033]">{activeCourse?.name.replaceAll("_", " ")}</span><span className="block text-[11px] text-[#718096]">{courseActivities.length} course activities</span></span></div><button type="button" onClick={() => { setActiveCourseId(""); setSelectedId(""); setSearch(""); setActivityFilter("all"); }} className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-[#d5dced] px-2.5 text-xs font-semibold text-[#53627a] hover:border-[#aeb5ef] hover:text-[#373dbb]"><ArrowRight className="h-3.5 w-3.5 rotate-180" />All courses</button></div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter course activities">{([{ id: "all", label: "All activities" }, { id: "homework", label: "Assignments" }, { id: "quiz", label: "Quizzes" }, { id: "material", label: "Materials" }] as const).map(({ id, label }) => <button key={id} type="button" aria-pressed={activityFilter === id} onClick={() => { setActivityFilter(id); setSelectedId(""); }} className={`min-h-8 rounded-md border px-3 text-xs font-medium ${activityFilter === id ? "border-[#c7ccf4] bg-[#eef0ff] text-[#373dbb]" : "border-[#dbe3ef] bg-white text-[#53627a] hover:bg-[#f8faff]"}`}>{label}</button>)}</div><input value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search course activities" placeholder="Search activities" className="h-9 w-full rounded-md border border-[#d5dced] px-3 text-xs outline-none focus:border-[#6d75d3] sm:w-56" /></div>
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(300px,0.82fr)_minmax(0,1.3fr)]">
          <section className="overflow-hidden rounded-lg border border-[#dbe3ef] bg-white"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e7ebf2] bg-[#f8faff] px-4 py-3"><div><h2 className="text-sm font-semibold text-[#172033]">Course activities</h2><p className="mt-0.5 text-[11px] text-[#718096]">{visible.length} shown · {courseActivities.length} total</p></div></div>{visible.length ? <ul className="divide-y divide-[#edf0f5]">{visible.map((assignment) => <li key={assignment.id}><button onClick={() => setSelectedId(assignment.id)} className={`w-full px-4 py-3 text-left transition hover:bg-[#f8faff] ${selected?.id === assignment.id ? "bg-[#f2f4ff]" : "bg-white"}`}><span className="flex items-start justify-between gap-3"><span className="min-w-0"><span className="block truncate text-sm font-semibold text-[#172033]">{assignment.title}</span><span className="mt-1 block truncate text-xs text-[#65748b]">{assignment.lessonTitle}</span></span><span className={`shrink-0 rounded-md px-2 py-1 text-[10px] font-semibold ${assignment.kind === "homework" ? "bg-amber-50 text-amber-800" : assignment.kind === "quiz" ? "bg-[#edf2fb] text-[#526b8b]" : "bg-emerald-50 text-emerald-700"}`}>{assignment.kind === "homework" ? "Assignment" : assignment.kind === "quiz" ? "Quiz" : "Material"}</span></span><span className="mt-2 flex items-center gap-1.5 text-[10px] text-[#718096]"><CalendarDays className="h-3.5 w-3.5" />{assignment.dueAt ? `Due ${dateLabel(assignment.dueAt)}` : "Shared resource"}</span></button></li>)}</ul> : <Empty text={search ? "No course activities match your search." : "No activities yet. Create an assignment, quiz link, or share course material."} />}</section>
          <section className="min-h-[320px] overflow-hidden rounded-lg border border-[#dbe3ef] bg-white">{selected ? <><div className="border-b border-[#e7ebf2] bg-[#f8faff] px-4 py-4 sm:px-5"><p className="text-[10px] font-semibold uppercase tracking-wide text-[#373dbb]">{selected.courseName} · {selected.lessonTitle}</p><div className="mt-1 flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-semibold text-[#172033]">{selected.title}</h2><p className="mt-1 text-xs text-[#65748b]">{selected.dueAt ? `Due ${dateLabel(selected.dueAt)}${selected.points ? ` · ${selected.points} points` : ""}` : "Shared course resource"}</p></div><span className="rounded-md bg-[#e8f4ef] px-2.5 py-1 text-[10px] font-semibold text-[#28765d]">{selected.kind === "homework" ? `${selected.submissions.length} submission${selected.submissions.length === 1 ? "" : "s"}` : selected.kind === "quiz" ? "Lesson quiz" : "Material"}</span></div></div><div className="border-b border-[#edf0f5] px-4 py-4 sm:px-5"><h3 className="text-xs font-semibold text-[#172033]">{selected.kind === "material" ? "About this material" : selected.kind === "quiz" ? "Quiz instructions" : "Instructions"}</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#53627a]">{selected.instructions}</p>{selected.kind === "material" && selected.resourceUrl && <a href={selected.resourceUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-9 items-center gap-2 rounded-md border border-[#cfd6ea] px-3 text-xs font-semibold text-[#373dbb] hover:bg-[#f5f6ff]"><FileText className="h-4 w-4" />Open shared material<ArrowRight className="h-3.5 w-3.5" /></a>}{selected.kind === "quiz" && <Link href={`/lessons/${selected.courseId}/${selected.lessonSlug}`} className="mt-3 inline-flex min-h-9 items-center gap-2 rounded-md bg-[#373dbb] px-3 text-xs font-semibold text-white hover:bg-[#2e34a4]"><ListChecks className="h-4 w-4" />Open lesson quiz<ArrowRight className="h-3.5 w-3.5" /></Link>}</div>{selected.kind === "homework" ? <div className="px-4 py-4 sm:px-5"><div className="mb-3 flex items-center justify-between gap-2"><h3 className="text-sm font-semibold text-[#172033]">Learner submissions</h3><span className="text-[10px] text-[#718096]">{selected.submissions.length} received · {reviewed} reviewed</span></div>{selected.submissions.length ? <div className="space-y-3">{selected.submissions.slice().sort((a, b) => Date.parse(b.submittedAt) - Date.parse(a.submittedAt)).map((submission) => { const key = `${selected.id}:${submission.learnerId}`; return <article key={submission.learnerId} className="rounded-md border border-[#e2e8f1] bg-white p-3"><div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-xs font-semibold text-[#172033]">{submission.learnerName}</p><p className="mt-0.5 text-[10px] text-[#718096]">Submitted {dateLabel(submission.submittedAt)}{selected.dueAt && Date.parse(submission.submittedAt) > Date.parse(selected.dueAt) ? " · Late" : ""}</p></div><span className={`rounded-md px-2 py-1 text-[10px] font-semibold ${submission.reviewedAt ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}>{submission.reviewedAt ? "Reviewed" : "Needs review"}</span></div><p className="mt-3 whitespace-pre-wrap rounded-md bg-[#f8faff] p-3 text-xs leading-5 text-[#53627a]">{submission.response}</p><label className="mt-3 block text-[10px] font-semibold text-[#53627a]">Feedback<textarea value={feedbackDrafts[key] ?? submission.feedback ?? ""} onChange={(event) => setFeedbackDrafts((current) => ({ ...current, [key]: event.target.value }))} rows={2} maxLength={2000} placeholder="Offer a helpful next step" className="mt-1 w-full resize-y rounded-md border border-[#d5dced] bg-white p-2.5 text-xs font-normal outline-none focus:border-[#6d75d3]" /></label><button onClick={() => saveReview(selected.id, submission.learnerId)} className="mt-2 inline-flex min-h-8 items-center gap-1.5 rounded-md border border-[#cfd6ea] px-3 text-[11px] font-semibold text-[#373dbb] hover:bg-[#f5f6ff]"><Check className="h-3.5 w-3.5" />Save feedback</button></article>; })}</div> : <Empty text="Learner submissions will appear here when students respond." />}</div> : selected.kind === "quiz" ? <div className="px-4 py-4 sm:px-5"><p className="rounded-md border border-[#dbe5f5] bg-[#f3f7ff] px-3 py-3 text-xs leading-5 text-[#53627a]">Quiz scores are recorded in <Link href="/dashboard/teacher/progress" className="font-semibold text-[#373dbb] underline">Progress &amp; results</Link> after a learner finishes the quiz on the linked lesson page.</p></div> : <div className="px-4 py-4 sm:px-5"><p className="text-xs leading-5 text-[#718096]">Learners can open this resource from their coursework page.</p></div>}</> : <div className="grid min-h-[380px] place-items-center p-6 text-center"><div><span className="mx-auto grid h-12 w-12 place-items-center rounded-lg bg-[#f1f3ff] text-[#373dbb]"><MessageSquareText className="h-6 w-6" /></span><h2 className="mt-3 text-sm font-semibold text-[#172033]">Your teaching workbench</h2><p className="mx-auto mt-1 max-w-xs text-xs leading-5 text-[#718096]">Choose an item to see its learner-facing details and activity, or create your first one.</p><button onClick={() => setShowCreate(true)} className="mt-4 inline-flex min-h-9 items-center gap-2 rounded-md bg-[#373dbb] px-3.5 text-xs font-semibold text-white"><FilePlus2 className="h-4 w-4" />Create learning item</button></div></div>}</section>
        </div>
        </>}
      </div></div>
    </div>
    {showCreate && <div className="fixed inset-0 z-[70] grid place-items-center overflow-y-auto bg-[#101a2e]/45 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowCreate(false); }}><section role="dialog" aria-modal="true" aria-labelledby="create-assignment-title" className="my-4 w-full max-w-2xl rounded-xl border border-[#dbe3ef] bg-white shadow-2xl"><div className="flex items-start justify-between gap-3 border-b border-[#e7ebf2] px-5 py-4"><div><p className="text-[10px] font-semibold uppercase tracking-wide text-[#373dbb]">Teaching resources</p><h2 id="create-assignment-title" className="mt-1 text-lg font-semibold text-[#172033]">Create learning item</h2><p className="mt-1 text-xs text-[#718096]">Choose how learners will use this course content.</p></div><button onClick={() => setShowCreate(false)} aria-label="Close learning item form" className="grid h-8 w-8 place-items-center rounded-md text-[#65748b] hover:bg-[#f1f3f8]"><X className="h-4 w-4" /></button></div><form onSubmit={publish} className="grid gap-4 p-5"><div><span className="mb-1.5 block text-xs font-semibold text-[#53627a]">Item type</span><div className="grid grid-cols-3 gap-2" role="group" aria-label="Learning item type">{([{ id: "homework", label: "Homework", icon: ClipboardList }, { id: "quiz", label: "Quiz link", icon: ListChecks }, { id: "material", label: "Material", icon: FileText }] as const).map(({ id, label, icon: Icon }) => <button key={id} type="button" aria-pressed={kind === id} onClick={() => { setKind(id); setNotice(""); }} className={`flex min-h-10 items-center justify-center gap-2 rounded-md border px-2 text-xs font-semibold transition ${kind === id ? "border-[#aeb5ef] bg-[#eef0ff] text-[#373dbb]" : "border-[#d5dced] bg-white text-[#53627a] hover:bg-[#f8faff]"}`}><Icon className="h-4 w-4" />{label}</button>)}</div></div><label className="grid gap-1.5 text-xs font-semibold text-[#53627a]">Title<input name="title" required maxLength={120} placeholder={kind === "homework" ? "e.g. Explain a relational database design" : kind === "quiz" ? "e.g. Python variables knowledge check" : "e.g. Lecture slides: relational models"} className="h-10 rounded-md border border-[#d5dced] px-3 text-sm font-normal text-[#172033] outline-none focus:border-[#6d75d3]" /></label><div className="grid gap-4 sm:grid-cols-2"><label className="grid gap-1.5 text-xs font-semibold text-[#53627a]">Course<select value={courseId} onChange={(event) => { setCourseId(event.target.value); const firstLesson = lessons.filter((lesson) => lesson.category_id === event.target.value).sort((a, b) => a.order - b.order)[0]; setLessonSlug(firstLesson?.slug ?? ""); }} className="h-10 rounded-md border border-[#d5dced] bg-white px-3 text-sm font-normal text-[#172033] outline-none focus:border-[#6d75d3]">{courses.map((course) => <option key={course.id} value={course.id}>{course.name.replaceAll("_", " ")}</option>)}</select></label><label className="grid gap-1.5 text-xs font-semibold text-[#53627a]">Related lesson<select required value={lessonSlug} onChange={(event) => setLessonSlug(event.target.value)} className="h-10 rounded-md border border-[#d5dced] bg-white px-3 text-sm font-normal text-[#172033] outline-none focus:border-[#6d75d3]">{courseLessons.map((lesson) => <option key={lesson.id} value={lesson.slug}>{lesson.title}</option>)}</select></label></div><label className="grid gap-1.5 text-xs font-semibold text-[#53627a]">{kind === "material" ? "Description" : "Instructions"}<textarea name="instructions" required maxLength={5000} rows={4} placeholder={kind === "material" ? "What is this resource and when should learners use it?" : "Explain what learners should do and what a strong response includes."} className="resize-y rounded-md border border-[#d5dced] p-3 text-sm font-normal leading-5 text-[#172033] outline-none focus:border-[#6d75d3]" /></label>{kind === "material" && <label className="grid gap-1.5 text-xs font-semibold text-[#53627a]">Material link<input name="resourceUrl" type="url" required placeholder="https://… (PDF, slides, code repository)" className="h-10 rounded-md border border-[#d5dced] px-3 text-sm font-normal text-[#172033] outline-none focus:border-[#6d75d3]" /><span className="text-[10px] font-normal text-[#718096]">Use a link learners can access, such as a PDF, slide deck, or code repository.</span></label>}{kind !== "material" && <div className={`grid gap-4 ${kind === "homework" ? "sm:grid-cols-2" : ""}`}><label className="grid gap-1.5 text-xs font-semibold text-[#53627a]">Due date and time<input type="datetime-local" name="dueAt" required min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)} className="h-10 rounded-md border border-[#d5dced] px-3 text-sm font-normal text-[#172033] outline-none focus:border-[#6d75d3]" /></label>{kind === "homework" && <label className="grid gap-1.5 text-xs font-semibold text-[#53627a]">Points<input type="number" name="points" required min={1} max={1000} defaultValue={10} className="h-10 rounded-md border border-[#d5dced] px-3 text-sm font-normal text-[#172033] outline-none focus:border-[#6d75d3]" /></label>}</div>}{notice && <p role="alert" className="text-xs text-rose-700">{notice}</p>}<div className="flex flex-wrap justify-end gap-2 border-t border-[#edf0f5] pt-4"><button type="button" onClick={() => setShowCreate(false)} className="min-h-9 rounded-md border border-[#d5dced] px-3.5 text-xs font-semibold text-[#53627a]">Cancel</button><button type="submit" className="inline-flex min-h-9 items-center gap-2 rounded-md bg-[#373dbb] px-4 text-xs font-semibold text-white hover:bg-[#2e34a4]"><FilePlus2 className="h-4 w-4" />Publish item</button></div></form></section></div>}
  </main>;
}

function TeacherNav({ active, mobile = false, collapsed = false }: { active: string; mobile?: boolean; collapsed?: boolean }) {
  return <nav aria-label="Teacher navigation" className={mobile ? "flex gap-1 overflow-x-auto lg:hidden" : `grid gap-1 ${collapsed ? "px-2" : "px-3"}`}>{nav.map(({ label, href, icon: Icon }) => <Link key={label} href={href} title={collapsed && !mobile ? label : undefined} aria-label={collapsed && !mobile ? label : undefined} aria-current={label === active ? "page" : undefined} className={mobile ? `inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md px-2.5 text-xs font-medium ${label === active ? "bg-[#eef0ff] text-[#373dbb]" : "text-[#53627a] hover:bg-[#f6f7fb]"}` : `flex min-h-10 items-center ${collapsed ? "justify-center px-1" : "gap-3 px-3"} rounded-md text-sm ${label === active ? "bg-[#eef0ff] font-semibold text-[#373dbb]" : "text-[#53627a] hover:bg-[#f6f7fb] hover:text-[#373dbb]"}`}><Icon className={mobile ? "h-4 w-4" : "h-[18px] w-[18px] shrink-0"} />{(!collapsed || mobile) && label}</Link>)}</nav>;
}
function Metric({ icon: Icon, label, value, detail, tone }: { icon: typeof ClipboardList; label: string; value: number; detail?: string; tone: "indigo" | "teal" | "blue" | "amber" }) {
  const colors = { indigo: "border-indigo-200/80 bg-indigo-50/60 text-indigo-700", teal: "border-teal-200/80 bg-teal-50/60 text-teal-700", blue: "border-blue-200/80 bg-blue-50/60 text-blue-700", amber: "border-amber-200/80 bg-amber-50/60 text-amber-800" };
  return <article className={`flex min-h-[86px] items-center gap-3 rounded-lg border px-4 py-3 ${colors[tone]}`}><span className="grid h-10 w-10 place-items-center rounded-md bg-white/80"><Icon className="h-5 w-5" /></span><span><span className="block text-xs text-[#65748b]">{label}</span><strong className="mt-1 block text-2xl leading-none text-[#172033]">{value}</strong>{detail && <span className="mt-1 block text-[10px] text-[#65748b]">{detail}</span>}</span></article>;
}
function Empty({ text }: { text: string }) { return <div className="px-5 py-8 text-center"><BookOpen className="mx-auto h-6 w-6 text-[#94a0b2]" /><p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[#718096]">{text}</p></div>; }
