"use client";

import Link from "next/link";
import Image from "next/image";
import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Activity,
  BookOpen,
  Check,
  ClipboardList,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Eye,
  FolderPlus,
  Layers3,
  LoaderCircle,
  PlayCircle,
  Save,
  X,
} from "lucide-react";
import SarmadLogo from "@/components/SarmadLogo";
import WorkspaceLogoutButton from "@/components/WorkspaceLogoutButton";
import TeacherWorkspaceChrome from "@/components/TeacherWorkspaceChrome";
import { courseMeta } from "@/data/courseMeta";
import TeacherSidebarControl, { useTeacherSidebarCollapsed } from "@/components/TeacherSidebarControl";

type Course = {
  id: string;
  name: string;
  slug: string;
  description?: string;
  course_category?: string;
  subject?: string;
};

type Lesson = {
  id: string;
  title: string;
  slug: string;
  category_id: string;
  group: string;
  order: number;
  content?: string;
};

type Section = { name: string; lessons: Lesson[] };

function sectionsFor(courseId: string, lessons: Lesson[]): Section[] {
  const groups = new Map<string, Lesson[]>();
  lessons
    .filter((lesson) => lesson.category_id === courseId)
    .slice()
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title))
    .forEach((lesson) => {
      const name = lesson.group?.trim() || "Lessons";
      const items = groups.get(name) ?? [];
      items.push(lesson);
      groups.set(name, items);
    });
  return Array.from(groups, ([name, items]) => ({ name, lessons: items }));
}

function flattenSections(sections: Section[]) {
  return sections.flatMap((section) => section.lessons.map((lesson) => ({ ...lesson, group: section.name })));
}

export default function TeacherCurriculumWorkspace({
  courses,
  lessons,
  displayName,
}: {
  courses: Course[];
  lessons: Lesson[];
  displayName: string;
}) {
  const availableCourses = useMemo(() => courses.slice().sort((a, b) => a.name.localeCompare(b.name)), [courses]);
  const [lessonRows, setLessonRows] = useState(lessons);
  const [courseId, setCourseId] = useState(availableCourses[0]?.id ?? "");
  const [sections, setSections] = useState<Section[]>(() => sectionsFor(availableCourses[0]?.id ?? "", lessons));
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});
  const [newSectionLesson, setNewSectionLesson] = useState("");
  const [newSectionName, setNewSectionName] = useState("");
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewLesson, setPreviewLesson] = useState<Lesson | null>(null);
  const { collapsed: sidebarCollapsed, toggle: toggleSidebar } = useTeacherSidebarCollapsed();
  const selectedCourse = availableCourses.find((course) => course.id === courseId);
  const allLessons = sections.flatMap((section) => section.lessons);

  function switchCourse(nextId: string) {
    if (dirty && !window.confirm("Discard your unsaved curriculum changes?")) return;
    setCourseId(nextId);
    setSections(sectionsFor(nextId, lessonRows));
    setCollapsedSections({});
    setDirty(false);
    setNotice(null);
    setNewSectionLesson("");
    setNewSectionName("");
  }

  function renameSection(index: number, name: string) {
    setSections((current) => current.map((section, sectionIndex) => sectionIndex === index ? { ...section, name } : section));
    setDirty(true);
  }

  function moveSection(index: number, delta: number) {
    const target = index + delta;
    if (target < 0 || target >= sections.length) return;
    setSections((current) => {
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setDirty(true);
  }

  function moveLesson(sectionIndex: number, lessonIndex: number, delta: number) {
    const target = lessonIndex + delta;
    const section = sections[sectionIndex];
    if (!section || target < 0 || target >= section.lessons.length) return;
    setSections((current) => current.map((item, index) => {
      if (index !== sectionIndex) return item;
      const nextLessons = [...item.lessons];
      [nextLessons[lessonIndex], nextLessons[target]] = [nextLessons[target], nextLessons[lessonIndex]];
      return { ...item, lessons: nextLessons };
    }));
    setDirty(true);
  }

  function moveLessonToSection(lessonId: string, targetName: string) {
    const source = sections.find((section) => section.lessons.some((lesson) => lesson.id === lessonId));
    const lesson = source?.lessons.find((item) => item.id === lessonId);
    if (!source || !lesson || source.name === targetName) return;

    setSections((current) => {
      const withoutLesson = current
        .map((section) => ({ ...section, lessons: section.lessons.filter((item) => item.id !== lessonId) }))
        .filter((section) => section.lessons.length);
      const targetIndex = withoutLesson.findIndex((section) => section.name === targetName);
      if (targetIndex >= 0) {
        return withoutLesson.map((section, index) => index === targetIndex ? { ...section, lessons: [...section.lessons, lesson] } : section);
      }
      return [...withoutLesson, { name: targetName, lessons: [lesson] }];
    });
    setDirty(true);
  }

  function createSection() {
    const name = newSectionName.trim();
    if (!name || !newSectionLesson) return;
    if (name.length > 80) {
      setNotice({ type: "error", text: "Section names must be 80 characters or fewer." });
      return;
    }
    if (sections.some((section) => section.name.trim().toLowerCase() === name.toLowerCase())) {
      setNotice({ type: "error", text: "A section with this name already exists." });
      return;
    }
    moveLessonToSection(newSectionLesson, name);
    setNewSectionName("");
    setNewSectionLesson("");
    setNotice(null);
  }

  async function saveCurriculum() {
    if (!courseId || !dirty || saving) return;
    const flattened = flattenSections(sections);
    const normalizedNames = sections.map((section) => section.name.trim());
    if (normalizedNames.some((name) => !name)) {
      setNotice({ type: "error", text: "Give every section a name before saving." });
      return;
    }
    if (new Set(normalizedNames.map((name) => name.toLowerCase())).size !== normalizedNames.length) {
      setNotice({ type: "error", text: "Section names must be unique within this course." });
      return;
    }
    if (flattened.length !== lessonRows.filter((lesson) => lesson.category_id === courseId).length) {
      setNotice({ type: "error", text: "Every published lesson must remain in the curriculum." });
      return;
    }

    setSaving(true);
    setNotice(null);
    try {
      const response = await fetch("/api/admin/curriculum", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          lessons: flattened.map((lesson) => ({ id: lesson.id, slug: lesson.slug, group: lesson.group })),
        }),
      });
      const payload = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !payload.ok) throw new Error(payload.error ?? "Could not save the curriculum.");

      const savedByKey = new Map(flattened.map((lesson, index) => [`${lesson.id}::${lesson.slug}`, { group: lesson.group, order: index + 1 }]));
      setLessonRows((current) => current.map((lesson) => {
        if (lesson.category_id !== courseId) return lesson;
        const saved = savedByKey.get(`${lesson.id}::${lesson.slug}`);
        return saved ? { ...lesson, ...saved } : lesson;
      }));
      setDirty(false);
      setNotice({ type: "success", text: "Curriculum saved. Learner outlines now use this section and lesson order." });
    } catch (error) {
      setNotice({ type: "error", text: error instanceof Error ? error.message : "Could not save the curriculum." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f7fc] text-[#0f172a]">
      <TeacherWorkspaceChrome displayName={displayName} current="Curriculum" />

      <div className={`mx-auto min-h-[calc(100vh-104px)] max-w-[1600px] overflow-clip bg-white lg:mx-5 lg:mb-5 lg:grid ${sidebarCollapsed ? "lg:grid-cols-[68px_minmax(0,1fr)]" : "lg:grid-cols-[255px_minmax(0,1fr)]"} lg:rounded-xl lg:border lg:border-[#e1e7f0]`}>
        <aside className={`hidden border-r-2 border-[#bdcbe0] bg-[#f4f7fc] shadow-[2px_0_10px_rgba(15,23,42,0.05)] lg:flex lg:flex-col ${sidebarCollapsed ? "items-center" : ""}`}>
          <div className={`relative flex w-full items-center ${sidebarCollapsed ? "justify-end px-4 py-4" : "justify-between px-6 py-6"}`}>{!sidebarCollapsed && <SarmadLogo variant="light" />}<TeacherSidebarControl collapsed={sidebarCollapsed} onClick={toggleSidebar} /></div>
          {!sidebarCollapsed && <p className="px-7 pb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8491a7]">Teacher workspace</p>}
          <TeacherNavigation active="Curriculum" collapsed={sidebarCollapsed} />
          <div className={`mt-auto w-full border-t border-[#d2dceb] py-4 ${sidebarCollapsed ? "px-2" : "px-5"}`}>
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#eef0ff] text-xs font-semibold text-[#373dbb]">{displayName.split(/[\s@]/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("")}</span>
              {!sidebarCollapsed && <span className="min-w-0"><span className="block truncate text-sm font-semibold text-[#162033]">{displayName}</span><span className="block text-xs text-[#718096]">Teacher</span><WorkspaceLogoutButton compact /></span>}
            </div>
          </div>
        </aside>

        <div className="min-w-0">
          <div className="px-4 py-5 sm:px-7 sm:py-7">
            <section className="mb-5 flex flex-wrap items-end justify-between gap-4 border-b border-[#e5eaf2] pb-5">
              <div>
                <p className="text-xs font-bold text-[#373dbb]">Teaching · Course structure</p>
                <h1 className="mt-1 text-xl font-bold leading-tight text-[#101a2e]">Course curriculum</h1>
                <p className="mt-2 max-w-2xl text-[13px] leading-5 text-[#65748b]">Arrange published lessons into sections and set the learner sequence.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => { setPreviewLesson(null); setPreviewOpen(true); }} className="inline-flex min-h-10 items-center gap-2 rounded-md border border-[#cfd6ea] bg-white px-3.5 text-[13px] font-semibold text-[#465570] hover:border-[#aab2ef] hover:text-[#373dbb]"><Eye className="h-4 w-4" />Preview course</button>
                <button type="button" onClick={saveCurriculum} disabled={!dirty || saving || !allLessons.length} className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#373dbb] px-4 text-sm font-semibold text-white transition hover:bg-[#2e34a4] disabled:cursor-not-allowed disabled:opacity-50">{saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{saving ? "Saving" : "Save curriculum"}</button>
              </div>
            </section>

            <section className="mb-5 grid gap-3 rounded-lg border border-[#dbe3ef] bg-[#f8faff] p-4 sm:grid-cols-[minmax(220px,1fr)_auto] sm:items-end sm:p-5">
              <label className="block text-xs font-semibold text-[#53627a]">Course
                <select value={courseId} onChange={(event) => switchCourse(event.target.value)} className="mt-1.5 h-10 w-full rounded-md border border-[#cfd8e6] bg-white px-3 text-sm text-[#172033] outline-none focus:border-[#6d75d3] focus:ring-2 focus:ring-[#eef0ff]">
                  {availableCourses.map((course) => <option key={course.id} value={course.id}>{course.name.replaceAll("_", " ")}</option>)}
                </select>
              </label>
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#65748b]">
                <span className="inline-flex items-center gap-2"><BookOpen className="h-4 w-4 text-[#607b9f]" />{allLessons.length} published {allLessons.length === 1 ? "lesson" : "lessons"}</span>
                <span className="inline-flex items-center gap-2"><Layers3 className="h-4 w-4 text-[#607b9f]" />{sections.length} {sections.length === 1 ? "section" : "sections"}</span>
              </div>
            </section>

            {notice && <div role="status" className={`mb-4 flex items-start gap-2 rounded-md border px-3.5 py-3 text-sm ${notice.type === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-800"}`}><CircleHelp className="mt-0.5 h-4 w-4 shrink-0" />{notice.text}</div>}

            <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,.75fr)]">
              <section aria-label="Curriculum editor" className="min-w-0">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <div><h2 className="text-base font-bold text-[#172033]">Sections and lessons</h2><p className="mt-1 text-xs text-[#718096]">Section order and lesson order determine the learner sequence.</p></div>
                  <span className={`text-xs font-medium ${dirty ? "text-amber-700" : "text-[#3f8068]"}`}>{dirty ? "Unsaved changes" : "All changes saved"}</span>
                </div>

                {!sections.length ? (
                  <div className="rounded-lg border border-dashed border-[#cfd8e6] bg-[#f8faff] px-5 py-8 text-center">
                    <BookOpen className="mx-auto h-6 w-6 text-[#607b9f]" />
                    <p className="mt-2 text-sm font-semibold text-[#172033]">No published lessons yet</p>
                    <p className="mt-1 text-xs text-[#65748b]">Create and publish a lesson before arranging this course outline.</p>
                    <Link href="/dashboard/teacher/lesson-builder" className="mt-4 inline-flex min-h-9 items-center gap-2 rounded-md bg-[#373dbb] px-3 text-xs font-semibold text-white"><BookOpen className="h-4 w-4" />Open lesson builder</Link>
                  </div>
                ) : sections.map((section, sectionIndex) => (
                  <article key={`${section.name}-${sectionIndex}`} className="mb-3 overflow-hidden rounded-lg border border-[#dbe3ef] bg-white">
                    <header className="flex flex-wrap items-center gap-2 border-b border-[#e7ebf2] bg-[#f5f7fc] px-3 py-3 sm:px-4">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-[#e9ecff] text-xs font-semibold text-[#373dbb]">{sectionIndex + 1}</span>
                      <label className="min-w-[150px] flex-1"><span className="sr-only">Section name</span><input value={section.name} onChange={(event) => renameSection(sectionIndex, event.target.value)} maxLength={80} className="h-9 w-full rounded-md border border-transparent bg-transparent px-2 text-sm font-semibold text-[#172033] outline-none hover:border-[#d5dced] focus:border-[#aab2ef] focus:bg-white" /></label>
                      <span className="shrink-0 text-xs text-[#718096]">{section.lessons.length} {section.lessons.length === 1 ? "lesson" : "lessons"}</span>
                      <button type="button" aria-expanded={!collapsedSections[String(sectionIndex)]} aria-label={`${collapsedSections[String(sectionIndex)] ? "Expand" : "Collapse"} ${section.name} lessons`} onClick={() => setCollapsedSections((current) => ({ ...current, [String(sectionIndex)]: !current[String(sectionIndex)] }))} className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-[#53627a] hover:bg-white hover:text-[#373dbb]"><ChevronDown className={`h-4 w-4 transition-transform ${collapsedSections[String(sectionIndex)] ? "-rotate-90" : ""}`} /></button>
                      <div className="flex shrink-0 items-center gap-1 border-l border-[#dbe3ef] pl-2">
                        <button type="button" title="Move section up" aria-label={`Move ${section.name} section up`} disabled={sectionIndex === 0} onClick={() => moveSection(sectionIndex, -1)} className="grid h-8 w-8 place-items-center rounded-md text-[#53627a] hover:bg-white hover:text-[#373dbb] disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
                        <button type="button" title="Move section down" aria-label={`Move ${section.name} section down`} disabled={sectionIndex === sections.length - 1} onClick={() => moveSection(sectionIndex, 1)} className="grid h-8 w-8 place-items-center rounded-md text-[#53627a] hover:bg-white hover:text-[#373dbb] disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
                      </div>
                    </header>
                    {!collapsedSections[String(sectionIndex)] && <ol className="divide-y divide-[#edf0f5]">
                      {section.lessons.map((lesson, lessonIndex) => (
                        <li key={`${lesson.id}:${lesson.slug}`} className="grid grid-cols-[28px_minmax(0,1fr)] items-start gap-x-2 px-3 py-3 sm:grid-cols-[30px_minmax(0,1fr)_minmax(128px,.55fr)_auto] sm:items-center sm:gap-3 sm:px-4">
                          <span className="grid h-7 w-7 place-items-center rounded-md bg-[#f4f6fa] text-[11px] font-semibold text-[#607b9f]">{lessonIndex + 1}</span>
                          <span className="min-w-0"><span className="block truncate text-sm font-medium text-[#172033]">{lesson.title}</span><span className="mt-0.5 block truncate text-xs text-[#718096]">{lesson.content || lesson.slug}</span></span>
                          <div className="col-start-2 mt-2 flex flex-wrap items-center gap-2 sm:col-start-auto sm:mt-0">
                            <select aria-label={`Section for ${lesson.title}`} value={section.name} onChange={(event) => {
                              if (event.target.value === "__create_section__") setNewSectionLesson(lesson.id);
                              else moveLessonToSection(lesson.id, event.target.value);
                            }} className="h-8 max-w-full rounded-md border border-[#d5dced] bg-white px-2 text-xs text-[#53627a] outline-none focus:border-[#6d75d3]">
                              {sections.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}
                              <option value="__create_section__">Create a section…</option>
                            </select>
                            {newSectionLesson === lesson.id && <div className="flex max-w-full items-center gap-1"><input autoFocus value={newSectionName} onChange={(event) => setNewSectionName(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") createSection(); if (event.key === "Escape") setNewSectionLesson(""); }} maxLength={80} placeholder="Section name" aria-label="New section name" className="h-8 min-w-0 w-32 rounded-md border border-[#cfd8e6] px-2 text-xs outline-none focus:border-[#6d75d3]" /><button type="button" onClick={createSection} className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-[#373dbb] text-white" aria-label="Create section and move lesson"><Check className="h-4 w-4" /></button><button type="button" onClick={() => setNewSectionLesson("")} className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-[#65748b] hover:bg-[#f2f4f8]" aria-label="Cancel new section"><X className="h-4 w-4" /></button></div>}
                          </div>
                          <div className="col-start-2 flex shrink-0 items-center gap-1 sm:col-start-auto sm:justify-end">
                            <button type="button" title="Move lesson up" aria-label={`Move ${lesson.title} up`} disabled={lessonIndex === 0} onClick={() => moveLesson(sectionIndex, lessonIndex, -1)} className="grid h-8 w-8 place-items-center rounded-md text-[#53627a] hover:bg-[#eef0ff] hover:text-[#373dbb] disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
                            <button type="button" title="Move lesson down" aria-label={`Move ${lesson.title} down`} disabled={lessonIndex === section.lessons.length - 1} onClick={() => moveLesson(sectionIndex, lessonIndex, 1)} className="grid h-8 w-8 place-items-center rounded-md text-[#53627a] hover:bg-[#eef0ff] hover:text-[#373dbb] disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
                          </div>
                        </li>
                      ))}
                    </ol>}
                  </article>
                ))}
              </section>

              <aside className="min-w-0 rounded-lg border border-[#dbe3ef] bg-[#f8faff] xl:sticky xl:top-36">
                <div className="flex items-center justify-between gap-3 border-b border-[#e4e9f2] px-4 py-3"><div><p className="text-xs font-semibold text-[#373dbb]">Learner view</p><h2 className="mt-0.5 text-sm font-semibold text-[#172033]">Course outline preview</h2></div><Eye className="h-4 w-4 text-[#607b9f]" /></div>
                <div className="p-4">
                  <p className="mb-3 text-xs font-semibold text-[#53627a]">{selectedCourse?.name.replaceAll("_", " ") ?? "Select a course"}</p>
                  {!sections.length ? <p className="text-xs text-[#718096]">Published lessons will appear in this outline.</p> : <ol className="space-y-3">
                    {sections.map((section, sectionIndex) => <li key={`${section.name}-${sectionIndex}`}>
                      <details open={sectionIndex === 0} className="group/outline">
                      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-md px-1 py-1.5 hover:bg-white [&::-webkit-details-marker]:hidden"><span className="grid h-6 w-6 place-items-center rounded-md bg-[#e9ecff] text-[10px] font-semibold text-[#373dbb]">{sectionIndex + 1}</span><span className="min-w-0 flex-1 truncate text-xs font-semibold text-[#172033]">{section.name || "Untitled section"}</span><span className="text-[10px] text-[#718096]">{section.lessons.length}</span><ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#718096] transition-transform group-open/outline:rotate-180" /></summary>
                      <ol className="ml-3 mt-1.5 space-y-0.5 border-l border-[#d7deea] pl-4">
                        {section.lessons.map((lesson, lessonIndex) => <li key={`${lesson.id}:${lesson.slug}`} className="flex min-h-7 items-center gap-2 text-xs text-[#53627a]"><PlayCircle className="h-3.5 w-3.5 shrink-0 text-[#607b9f]" /><span className="min-w-0 flex-1 truncate">{lesson.title}</span><span className="text-[10px] text-[#8a96a8]">{lessonIndex + 1}</span></li>)}
                      </ol>
                      </details>
                    </li>)}
                  </ol>}
                  <button type="button" onClick={() => { setPreviewLesson(null); setPreviewOpen(true); }} className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#373dbb] hover:underline">Open learner course page<ArrowRight className="h-3.5 w-3.5" /></button>
                </div>
              </aside>
            </div>

            {dirty && <div className="sticky bottom-3 z-20 mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#cfd6ea] bg-white/95 p-3 shadow-lg backdrop-blur">
              <span className="text-xs font-medium text-[#65748b]">Your outline changes are not live until saved.</span>
              <button type="button" onClick={saveCurriculum} disabled={saving} className="inline-flex min-h-9 items-center gap-2 rounded-md bg-[#373dbb] px-3 text-xs font-semibold text-white disabled:opacity-60">{saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{saving ? "Saving" : "Save curriculum"}</button>
            </div>}
          </div>
        </div>
      </div>
      {previewOpen && <div className="fixed inset-0 z-[100] grid place-items-center bg-[#101a2e]/55 p-3 sm:p-6" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) { setPreviewLesson(null); setPreviewOpen(false); } }}>
        <section role="dialog" aria-modal="true" aria-labelledby="course-preview-title" className="flex h-[min(92vh,900px)] w-full max-w-[1280px] flex-col overflow-hidden rounded-xl border border-[#dbe3ef] bg-white shadow-2xl">
          <header className="flex min-h-12 items-center justify-between gap-3 border-b border-[#e1e7f0] px-4">
            <div className="flex min-w-0 items-center gap-3"><button type="button" onClick={() => previewLesson ? setPreviewLesson(null) : setPreviewOpen(false)} className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-semibold text-[#53627a] hover:bg-[#f2f5fa]"><ArrowLeft className="h-4 w-4" />{previewLesson ? "Back to course outline" : "Back to curriculum"}</button><span className="h-5 border-l border-[#dbe3ef]" /><h2 id="course-preview-title" className="truncate text-sm font-semibold text-[#172033]">{previewLesson?.title ?? `${selectedCourse?.name.replaceAll("_", " ")} · Learner preview`}</h2></div>
            <div className="flex shrink-0 items-center gap-2"><button type="button" onClick={() => { setPreviewLesson(null); setPreviewOpen(false); }} aria-label="Close course preview" className="grid h-8 w-8 place-items-center rounded-md text-[#65748b] hover:bg-[#f2f5fa]"><X className="h-4 w-4" /></button></div>
          </header>
          {previewLesson ? <iframe title={`${previewLesson.title} lesson preview`} src={`/lessons/${courseId}/${previewLesson.slug}?teacherPreview=modal`} className="min-h-0 w-full flex-1 bg-white" /> : <div className="min-h-0 flex-1 overflow-y-auto bg-[#f8faff] p-3 sm:p-4">
            <article className="mx-auto grid max-w-5xl items-start gap-2 lg:grid-cols-[minmax(0,1.35fr)_minmax(260px,.65fr)]">
              <div className="space-y-2">
              <div className="flex flex-col justify-center rounded-lg border border-[#dbe3ef] bg-white p-5 sm:p-7">
                  <div className="flex flex-wrap gap-2 text-[10px] font-semibold uppercase tracking-wide"><span className="rounded-full bg-[#eef0ff] px-2.5 py-1 text-[#373dbb]">{selectedCourse?.course_category || "Course"}</span><span className="rounded-full bg-[#f1f4f8] px-2.5 py-1 text-[#607080]">Self-paced</span></div>
                  <h3 className="mt-3 text-2xl font-bold leading-tight text-[#172033]">{selectedCourse?.name.replaceAll("_", " ") ?? "Course preview"}</h3>
                  <p className="mt-2 max-w-xl text-sm leading-6 text-[#53627a]">{selectedCourse?.description || "Explore this course outline and learn at your own pace."}</p>
                  <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#65748b]"><span className="inline-flex items-center gap-2"><BookOpen className="h-4 w-4 text-[#607b9f]" />{allLessons.length} {allLessons.length === 1 ? "lesson" : "lessons"}</span><span className="inline-flex items-center gap-2"><Layers3 className="h-4 w-4 text-[#607b9f]" />{sections.length} {sections.length === 1 ? "section" : "sections"}</span><span>Learn at your pace</span></div>
              </div>
                <section className="rounded-lg border border-[#dbe3ef] bg-white p-5 sm:p-6"><p className="text-[11px] font-semibold uppercase tracking-wide text-[#373dbb]">Course outline</p><h4 className="mt-1 text-lg font-bold text-[#172033]">What you will study</h4>
                  {!allLessons.length ? <div className="mt-4 rounded-md border border-dashed border-[#cfd8e6] bg-[#f8faff] px-4 py-8 text-center"><BookOpen className="mx-auto h-6 w-6 text-[#607b9f]" /><p className="mt-2 text-sm font-semibold text-[#172033]">This course does not have topics yet</p><p className="mt-1 text-xs text-[#718096]">The instructor has not added any lessons to the course outline.</p></div> : <ol className="mt-3 divide-y divide-[#edf0f5] rounded-md border border-[#e1e7f0]">{sections.map((section, sectionIndex) => <li key={`${section.name}-${sectionIndex}`}><details open={sectionIndex === 0} className="group"><summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 bg-[#f8faff] px-4 py-3 [&::-webkit-details-marker]:hidden"><span className="grid h-7 w-7 place-items-center rounded-md bg-[#e9ecff] text-xs font-semibold text-[#373dbb]">{sectionIndex + 1}</span><span className="text-sm font-semibold text-[#172033]">{section.name}</span><span className="ml-auto text-xs text-[#718096]">{section.lessons.length} {section.lessons.length === 1 ? "lesson" : "lessons"}</span><ChevronRight className="h-4 w-4 rotate-90 text-[#718096] transition-transform group-open:rotate-[270deg]" /></summary><ol className="divide-y divide-[#edf0f5]">{section.lessons.map((lesson, lessonIndex) => <li key={`${lesson.id}:${lesson.slug}`}><button type="button" onClick={() => setPreviewLesson(lesson)} className="flex min-h-11 w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-[#53627a] hover:bg-[#f5f6ff] hover:text-[#373dbb]"><PlayCircle className="h-4 w-4 shrink-0 text-[#607b9f]" /><span className="min-w-0 flex-1">{lesson.title}</span><span className="text-xs text-[#8a96a8]">{lessonIndex + 1}</span><ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#9aa7b8]" /></button></li>)}</ol></details></li>)}</ol>}
                </section>
              </div>
                <aside className="space-y-3">
                  <div className="relative h-[150px] overflow-hidden rounded-lg border border-[#dce4f1] bg-[#eef2ff] sm:h-[180px]">
                    <Image src={courseMeta[courseId]?.logo || "/images/course-default.jpg"} alt={`${selectedCourse?.name ?? "Course"} course artwork`} fill sizes="(max-width: 1024px) 100vw, 420px" className="object-cover" />
                  </div>
                  <section className="rounded-lg border border-[#dbe3ef] bg-white p-5 sm:p-6"><h4 className="text-base font-bold text-[#172033]">About this course</h4><p className="mt-2 text-sm leading-6 text-[#65748b]">{selectedCourse?.description || "Explore the course topics and learn through a guided sequence of lessons."}</p><dl className="mt-4 space-y-3 border-t border-[#e7ebf2] pt-4 text-xs"><div className="flex justify-between gap-3"><dt className="text-[#65748b]">Subject</dt><dd className="font-medium text-[#172033]">{selectedCourse?.subject || selectedCourse?.course_category || "General"}</dd></div><div className="flex justify-between gap-3"><dt className="text-[#65748b]">Lessons</dt><dd className="font-medium text-[#172033]">{allLessons.length}</dd></div><div className="flex justify-between gap-3"><dt className="text-[#65748b]">Learning format</dt><dd className="font-medium text-[#172033]">Self-paced</dd></div></dl><div className="mt-4 flex items-center gap-3 border-t border-[#e7ebf2] pt-4"><span className="grid h-10 w-10 place-items-center rounded-full bg-[#e4f2ee] text-xs font-semibold text-[#087f76]">SA</span><span><span className="block text-sm font-semibold text-[#172033]">Sarmad Academy</span><span className="mt-0.5 block text-xs text-[#65748b]">Course instructor</span></span></div></section>
                </aside>
            </article>
          </div>}
        </section>
      </div>}
    </main>
  );
}

function TeacherNavigation({ active, mobile = false, collapsed = false }: { active: string; mobile?: boolean; collapsed?: boolean }) {
  const links = [
    { label: "Overview", href: "/dashboard/teacher", icon: Layers3 },
    { label: "Lesson builder", href: "/dashboard/teacher/lesson-builder", icon: BookOpen },
    { label: "Curriculum", href: "/dashboard/teacher/curriculum", icon: Layers3 },
    { label: "Coursework", href: "/dashboard/teacher/assignments", icon: ClipboardList },
    { label: "Progress & results", href: "/dashboard/teacher/progress", icon: Activity },
    { label: "Course catalog", href: "/courses", icon: BookOpen },
    { label: "Learner preview", href: "/lessons", icon: PlayCircle },
  ];
  return (
    <>
      <nav aria-label="Teacher navigation" className={mobile ? "flex gap-1 overflow-x-auto border-b border-[#e7ebf2] bg-white px-3 py-2 lg:hidden" : `grid gap-1 ${collapsed ? "px-2" : "px-3"}`}>
        {links.map(({ label, href, icon: Icon }) => <Link key={label} href={href} title={collapsed && !mobile ? label : undefined} aria-label={collapsed && !mobile ? label : undefined} aria-current={label === active ? "page" : undefined} className={mobile ? `inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md px-2.5 text-xs font-medium ${label === active ? "bg-[#eef0ff] text-[#373dbb]" : "text-[#53627a] hover:bg-[#f6f7fb]"}` : `flex min-h-10 items-center ${collapsed ? "justify-center px-1" : "gap-3 px-3"} rounded-md text-sm transition-colors ${label === active ? "bg-[#eef0ff] font-semibold text-[#373dbb]" : "text-[#53627a] hover:bg-[#f6f7fb] hover:text-[#373dbb]"}`}>
          <Icon className={mobile ? "h-4 w-4" : "h-[18px] w-[18px] shrink-0"} aria-hidden="true" />{(!collapsed || mobile) && label}
        </Link>)}
      </nav>
      {!mobile && <div className="px-3 pb-3 pt-2"><span className="flex items-center gap-2 rounded-md bg-[#f8faff] px-3 py-2 text-xs text-[#718096]"><FolderPlus className="h-4 w-4 text-[#607b9f]" />Manage course sequence</span></div>}
    </>
  );
}
