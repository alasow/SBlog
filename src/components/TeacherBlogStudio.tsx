"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AlertCircle, Clock3, Eye, FileText, LoaderCircle, Pencil, Plus, Save, Sparkles } from "lucide-react";
import type { BlogReviewEvent } from "@/lib/blog-draft-types";
import BlogBlockEditor from "@/components/BlogBlockEditor";
import BlogMarkdownContent from "@/components/BlogMarkdownContent";

type BlogDraft = {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  coverImageUrl?: string;
  content: string;
  status: "draft" | "submitted" | "changes_requested" | "published";
  authorName: string;
  reviewNote?: string;
  scheduledAt?: string;
  unpublishedAt?: string;
  reviews?: BlogReviewEvent[];
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
};

type EditorDraft = Omit<BlogDraft, "id" | "createdAt" | "updatedAt" | "status" | "authorName"> & { id?: string; updatedAt?: string; status?: BlogDraft["status"]; authorName?: string };

const emptyDraft: EditorDraft = { title: "", slug: "", category: "Learning", summary: "", coverImageUrl: "", content: "" };

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function snapshot(draft: EditorDraft) {
  return JSON.stringify([draft.title, draft.slug, draft.category, draft.summary, draft.coverImageUrl ?? "", draft.content]);
}

export default function TeacherBlogStudio() {
  const [drafts, setDrafts] = useState<BlogDraft[]>([]);
  const [editor, setEditor] = useState<EditorDraft>({ ...emptyDraft, status: "draft" });
  const [slugEdited, setSlugEdited] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [autoSaving, setAutoSaving] = useState(false);
  const [view, setView] = useState<"write" | "preview">("write");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const lastSavedSnapshot = useRef("");

  const loadDrafts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/teacher/blog-drafts", { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Could not load your drafts.");
      setDrafts(payload.drafts as BlogDraft[]);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load your drafts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadDrafts(); }, [loadDrafts]);

  const wordCount = useMemo(() => editor.content.trim() ? editor.content.trim().split(/\s+/).length : 0, [editor.content]);
  const editorSnapshot = useMemo(() => snapshot(editor), [editor]);
  const updateTitle = (title: string) => setEditor((current) => ({
    ...current,
    title,
    ...(!slugEdited ? { slug: slugify(title) } : {}),
  }));

  function startNewDraft() {
    setEditor({ ...emptyDraft, status: "draft" });
    setSlugEdited(false);
    setError("");
    setNotice("");
    setView("write");
    lastSavedSnapshot.current = snapshot(emptyDraft);
  }

  function loadMachineLearningSample() {
    if ((editor.title.trim() || editor.content.trim()) && editorSnapshot !== lastSavedSnapshot.current && !window.confirm("Replace the current unsaved article with the Machine Learning sample?")) return;
    const sample: EditorDraft = {
      title: "Machine Learning, Clearly: How Computers Learn from Examples",
      slug: "machine-learning-clearly-how-computers-learn",
      category: "Technology",
      summary: "A practical introduction to machine learning: what models learn, how training examples work, and how to evaluate a result without treating it as magic.",
      coverImageUrl: "/CourseSideBarlogos/data-analysis.svg",
      status: "draft",
      content: machineLearningSample,
    };
    setEditor(sample);
    setSlugEdited(true);
    setError("");
    setNotice("Sample loaded. It is not saved until you choose Save draft.");
    setView("write");
    lastSavedSnapshot.current = snapshot(sample);
  }

  function openDraft(draft: BlogDraft) {
    setEditor({ ...draft });
    setSlugEdited(true);
    setError("");
    setNotice("");
    setView("write");
    lastSavedSnapshot.current = snapshot(draft);
  }

  const persistDraft = useCallback(async (action: "save" | "submit", quiet = false, currentDraft = editor) => {
    if (!currentDraft.title.trim() || !currentDraft.slug.trim() || !currentDraft.content.trim()) return;
    if (quiet) setAutoSaving(true);
    else setSaving(true);
    setError("");
    if (!quiet) setNotice("");
    try {
      const response = await fetch("/api/teacher/blog-drafts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...currentDraft, action }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Could not save this draft.");
      const saved = payload.draft as BlogDraft;
      setDrafts((current) => [saved, ...current.filter((draft) => draft.id !== saved.id)].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
      lastSavedSnapshot.current = snapshot(saved);
      setEditor((current) => {
        if (current.id !== currentDraft.id) return current;
        if (quiet && snapshot(current) !== snapshot(currentDraft)) return { ...current, id: saved.id, updatedAt: saved.updatedAt, authorName: saved.authorName };
        return { ...saved };
      });
      setSlugEdited(true);
      if (!quiet) setNotice(action === "submit" ? "Sent to the Sarmad editorial team for review." : "Draft saved");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save this draft.");
    } finally {
      if (quiet) setAutoSaving(false);
      else setSaving(false);
    }
  }, [editor]);

  useEffect(() => {
    if (saving || autoSaving || !editor.title.trim() || !editor.slug.trim() || !editor.content.trim() || editor.status === "submitted" || editor.status === "published" || editorSnapshot === lastSavedSnapshot.current) return;
    const timer = window.setTimeout(() => { void persistDraft("save", true, editor); }, 1400);
    return () => window.clearTimeout(timer);
  }, [editor, editorSnapshot, persistDraft, saving, autoSaving]);

  return (
    <div className="space-y-5 px-4 py-5 sm:px-6 sm:py-6">
      <section className="flex flex-wrap items-end justify-between gap-4 rounded-lg border border-[#dbe3ef] bg-white px-5 py-5 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#373dbb]"><Sparkles className="h-4 w-4" aria-hidden="true" />Independent writing space</div>
          <h1 className="mt-2 text-2xl font-semibold text-[#142039]">Blog Studio</h1>
          <p className="mt-1 max-w-2xl text-sm text-[#65748b]">Write practical ideas and stories for the Sarmad learning community. Submit finished work for editorial review before it goes live.</p>
        </div>
        <div className="flex flex-wrap gap-2"><button type="button" onClick={loadMachineLearningSample} className="inline-flex min-h-10 items-center gap-2 rounded-md border border-[#cbd5e5] bg-white px-3.5 text-sm font-semibold text-[#445875] transition hover:border-[#aab8cf] hover:bg-[#f8faff]"><FileText className="h-4 w-4" aria-hidden="true" />Load ML sample</button><button type="button" onClick={startNewDraft} className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#373dbb] px-4 text-sm font-semibold text-white transition hover:bg-[#2e34a4]"><Plus className="h-4 w-4" aria-hidden="true" />New article</button></div>
      </section>

      <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(230px,0.72fr)_minmax(0,2fr)]">
        <aside className="min-w-0 rounded-lg border border-[#dbe3ef] bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-[#e7ebf2] px-4 py-3">
            <div><h2 className="text-sm font-semibold text-[#172033]">Your drafts</h2><p className="mt-0.5 text-xs text-[#718096]">{drafts.length} saved</p></div>
            <FileText className="h-4 w-4 text-[#65748b]" aria-hidden="true" />
          </div>
          <div className="max-h-[520px] overflow-y-auto p-2">
            {loading ? <div className="flex items-center gap-2 px-3 py-6 text-sm text-[#65748b]"><LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />Loading drafts</div> : drafts.length === 0 ? <p className="px-3 py-6 text-sm leading-6 text-[#718096]">No drafts yet. Start an article and it will appear here.</p> : drafts.map((draft) => {
              const selected = editor.id === draft.id;
              return <button key={draft.id} type="button" onClick={() => openDraft(draft)} className={`mb-1 block w-full rounded-md border px-3 py-3 text-left transition ${selected ? "border-[#c8ccff] bg-[#f1f2ff]" : "border-transparent hover:border-[#e1e7f0] hover:bg-[#f8faff]"}`}>
                <span className="block truncate text-sm font-semibold text-[#172033]">{draft.title}</span>
                <span className="mt-1 block truncate text-xs text-[#65748b]">{draft.category} · {statusLabel(draft)}</span>
                <span className="mt-2 flex items-center gap-1 text-[11px] text-[#8290a5]"><Clock3 className="h-3 w-3" aria-hidden="true" />Updated {new Date(draft.updatedAt).toLocaleDateString()}</span>
              </button>;
            })}
          </div>
        </aside>

        <form onSubmit={(event) => { event.preventDefault(); void persistDraft("save"); }} className="min-w-0 rounded-lg border border-[#dbe3ef] bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e7ebf2] px-4 py-3 sm:px-5">
            <div><h2 className="text-sm font-semibold text-[#172033]">Article editor</h2><p className="mt-0.5 text-xs text-[#718096]">{statusLabel(editor)} · {wordCount} words{autoSaving ? " · Saving…" : editor.id && editorSnapshot === lastSavedSnapshot.current ? " · Saved" : ""}</p></div>
            <div className="flex flex-wrap gap-2">
              <button type="submit" disabled={saving || autoSaving || loading || editor.status === "submitted" || editor.status === "published"} className="inline-flex min-h-9 items-center gap-2 rounded-md border border-[#cbd5e5] bg-white px-3.5 text-sm font-semibold text-[#34445f] transition hover:border-[#373dbb] hover:text-[#373dbb] disabled:cursor-not-allowed disabled:opacity-60">{saving || autoSaving ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}{saving || autoSaving ? "Saving" : "Save draft"}</button>
              <button type="button" onClick={(event) => { if (event.currentTarget.form?.reportValidity()) void persistDraft("submit"); }} disabled={saving || loading || editor.status === "submitted" || editor.status === "published"} className="inline-flex min-h-9 items-center gap-2 rounded-md bg-[#373dbb] px-3.5 text-sm font-semibold text-white transition hover:bg-[#2e34a4] disabled:cursor-not-allowed disabled:opacity-60">Submit for review</button>
            </div>
          </div>
          <div className="space-y-4 p-4 sm:p-5">
            {(error || notice) && <div role={error ? "alert" : "status"} className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm ${error ? "border-rose-200 bg-rose-50 text-rose-700" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>{error && <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />}{error || notice}</div>}
            {editor.reviewNote && <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900"><span className="font-semibold">Editor feedback: </span>{editor.reviewNote}</div>}
            {editor.unpublishedAt && <div className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">This article was unpublished on {new Date(editor.unpublishedAt).toLocaleString()}. Revise it and submit again when ready.</div>}
            {editor.status === "published" && <p className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">Published at <a className="font-semibold underline" href={`/insights/${editor.slug}`} target="_blank" rel="noreferrer">/insights/{editor.slug}</a></p>}
            <fieldset disabled={editor.status === "submitted" || editor.status === "published"} className="grid gap-4 disabled:opacity-70 sm:grid-cols-2">
              <Field label="Article title" className="sm:col-span-2"><input required value={editor.title} onChange={(event) => updateTitle(event.target.value)} placeholder="A clear, useful headline" className={inputClass} /></Field>
              <Field label="URL slug"><input required value={editor.slug} onChange={(event) => { setSlugEdited(true); setEditor((current) => ({ ...current, slug: event.target.value })); }} placeholder="article-url" className={inputClass} /></Field>
              <Field label="Topic"><select value={editor.category} onChange={(event) => setEditor((current) => ({ ...current, category: event.target.value }))} className={inputClass}><option>Learning</option><option>Study skills</option><option>Technology</option><option>Science</option><option>Student stories</option><option>Teaching</option><option>General</option></select></Field>
              <Field label="Short summary" className="sm:col-span-2"><textarea value={editor.summary} onChange={(event) => setEditor((current) => ({ ...current, summary: event.target.value }))} rows={2} placeholder="What will a reader take away?" className={`${inputClass} resize-y`} /></Field>
              <Field label="Cover image URL" className="sm:col-span-2"><input type="text" value={editor.coverImageUrl ?? ""} onChange={(event) => setEditor((current) => ({ ...current, coverImageUrl: event.target.value }))} placeholder="https://… or /images/article-cover.jpg" className={inputClass} /></Field>
            </fieldset>
            <div className="overflow-hidden rounded-md border border-[#e3e9f2]">
              <div className="flex items-center justify-between gap-3 border-b border-[#e3e9f2] bg-[#f8faff] px-3 py-2"><span className="text-xs font-semibold text-[#52627b]">Article body</span><div role="group" aria-label="Article body mode" className="flex rounded-md border border-[#d5deeb] bg-white p-0.5"><button type="button" onClick={() => setView("write")} aria-pressed={view === "write"} className={`inline-flex min-h-8 items-center gap-1.5 rounded px-2.5 text-xs font-semibold ${view === "write" ? "bg-[#eef0ff] text-[#373dbb]" : "text-[#60718b] hover:bg-slate-50"}`}><Pencil className="h-3.5 w-3.5" aria-hidden="true" />Write</button><button type="button" onClick={() => setView("preview")} aria-pressed={view === "preview"} className={`inline-flex min-h-8 items-center gap-1.5 rounded px-2.5 text-xs font-semibold ${view === "preview" ? "bg-[#eef0ff] text-[#373dbb]" : "text-[#60718b] hover:bg-slate-50"}`}><Eye className="h-3.5 w-3.5" aria-hidden="true" />Preview</button></div></div>
              {view === "write" ? <BlogBlockEditor content={editor.content} disabled={editor.status === "submitted" || editor.status === "published"} onChange={(content) => setEditor((current) => ({ ...current, content }))} /> : <div className="min-h-[360px] px-4 py-5 sm:px-6">{editor.coverImageUrl && <Image src={editor.coverImageUrl} alt="" width={1200} height={675} unoptimized className="mb-5 aspect-[16/7] w-full rounded-md object-cover" />}{editor.title && <h2 className="mb-3 text-2xl font-semibold text-[#142039]">{editor.title}</h2>}{editor.summary && <p className="mb-5 text-base leading-7 text-[#667792]">{editor.summary}</p>}<BlogMarkdownContent content={editor.content} /></div>}
            </div>
            <p className="border-t border-[#edf0f5] pt-3 text-xs leading-5 text-[#718096]">Submitted articles are reviewed by Sarmad administrators before they appear on the public Insights page.</p>
            {editor.reviews && editor.reviews.length > 0 && <details className="border-t border-[#edf0f5] pt-3" open><summary className="cursor-pointer text-xs font-semibold text-[#52627b]">Editorial history ({editor.reviews.length})</summary><ol className="mt-3 space-y-3 border-l border-[#dbe3ef] pl-4">{editor.reviews.map((event) => <li key={event.id} className="relative"><span className="absolute -left-[20px] top-1 h-2 w-2 rounded-full bg-[#6b7dd1]" /><p className="text-xs font-semibold text-[#33445e]">{teacherReviewLabel(event.action)} <span className="font-normal text-[#718096]">· {event.actorLabel}</span></p>{event.note && <p className="mt-1 text-xs leading-5 text-[#60718b]">{event.note}</p>}<time className="mt-1 block text-[10px] text-[#94a0b1]">{new Date(event.createdAt).toLocaleString()}</time></li>)}</ol></details>}
          </div>
        </form>
      </div>
    </div>
  );
}

const machineLearningSample = `## The central idea

Machine learning is a way to build software that improves at a task by learning patterns from examples. Instead of writing a separate rule for every situation, we give a learning algorithm data, define what a useful answer looks like, and let it adjust a model until its results become more accurate.

That does not mean a computer understands the world as a person does. A model finds statistical relationships in the information it was shown. It can be useful, but it can also be confidently wrong when examples are incomplete, biased, or unlike the situation it meets later.

> A machine-learning model is not a box of answers. It is a set of learned patterns that helps produce an answer for a new example.

![video:How a neural network learns from examples](https://www.youtube.com/watch?v=aircAruvnKk)

## Learning from examples

Imagine sorting messages into “important” and “not important.” A traditional program might rely on a long list of hand-written rules. A machine-learning approach instead studies messages that people have already sorted. During training, the model compares its predictions with the known labels and gradually changes its internal parameters to reduce its mistakes.

After training, we evaluate it on examples it did not train on. This is important: a model that memorizes its practice set may look excellent during training and still fail on new messages. The goal is not memorization; it is generalization.

![A simple visual guide to learning patterns](/illustrations/learning.jpg)

## Three common learning setups

- **Supervised learning:** examples include a target answer, such as a labeled image or a house price. The model learns to predict that target.
- **Unsupervised learning:** examples have no supplied answer. The model looks for structure, such as groups of similar customers or documents.
- **Reinforcement learning:** an agent takes actions and receives rewards or penalties. It learns a strategy that earns more reward over time.

These are useful starting categories, not strict boundaries. Real systems can combine techniques, and the best approach depends on the question, available data, and cost of mistakes.

## A tiny training example

Suppose we want to estimate study time from the number of practice questions completed. A simple linear model has the form \`hours = weight × questions + bias\`. The weight controls the slope, while the bias shifts the estimate. Training searches for values that fit the examples reasonably well.

\`\`\`python
questions = [2, 4, 6, 8]
hours = [1, 2, 3, 4]

weight = 0.5
bias = 0.0

def estimate_study_hours(question_count):
    return weight * question_count + bias

print(estimate_study_hours(10))  # 5.0 hours
\`\`\`

This example is deliberately simple. A real training process would learn the parameters from many examples, measure error, and check whether the relationship still works for students outside the training sample. The estimate is a guide, not a promise about an individual learner.

## Match the task to the learning setup

| Question | Useful starting point | Example input | Model output |
| --- | --- | --- | --- |
| Is this message spam? | Supervised classification | Message text | Spam or not spam |
| Which documents are similar? | Unsupervised grouping | Document features | Groups of documents |
| Which action should an agent take? | Reinforcement learning | State and available actions | A chosen action |
| What might this item cost? | Supervised regression | Item details | A numeric estimate |

![A visual overview of data and model relationships](/CourseSideBarlogos/data-analysis.svg)

## How to judge a model

Accuracy is only one part of evaluation. Ask what errors matter most, whether the test examples resemble real use, and whether performance differs across important groups. A model that is slightly less accurate overall may still be preferable if its mistakes are easier to detect and correct.

Keep a clear baseline, reserve data for testing, and inspect examples where the model fails. For a high-impact decision, use human review and a way to appeal or correct an outcome. Monitoring matters too, because data and user behavior can change after deployment.

## A practical first experiment

Choose a narrow question you can answer with data you are allowed to use. Write down the input, the desired output, and the cost of a wrong prediction. Start with a simple baseline, split training and test examples, and compare results before adding complexity.

For a guided next step, work through this course. Treat each model as a hypothesis to test, explain its limits, and keep the people affected by its output in the loop.

[Google Machine Learning Crash Course](https://developers.google.com/machine-learning/crash-course)

---

## Takeaway

Machine learning is most useful when the task is well defined, the examples are relevant, and evaluation reflects real consequences. Learn the workflow—collect, train, test, inspect, and monitor—before reaching for a larger model. The most professional result is not the most complicated one; it is the simplest approach that works reliably for the learners and educators who depend on it.`;

function statusLabel(draft: { status?: BlogDraft["status"]; scheduledAt?: string; unpublishedAt?: string }) {
  if (draft.status === "submitted" && draft.scheduledAt) return "Scheduled";
  if (draft.status === "submitted") return "In review";
  if (draft.status === "changes_requested") return "Changes requested";
  if (draft.status === "published") return "Published";
  if (draft.unpublishedAt) return "Unpublished";
  return "Draft";
}

function teacherReviewLabel(action: BlogReviewEvent["action"]) {
  return ({ submitted: "Submitted for review", changes_requested: "Changes requested", scheduled: "Scheduled for publication", schedule_cancelled: "Schedule cancelled", published: "Published", unpublished: "Article unpublished", edited: "Article edited" })[action];
}

const inputClass = "mt-1.5 min-h-10 w-full rounded-md border border-[#d7dfeb] bg-white px-3 py-2 text-sm text-[#172033] outline-none transition placeholder:text-[#9aa6b7] focus:border-[#7479dc] focus:ring-2 focus:ring-[#373dbb]/10";

function Field({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return <label className={`block min-w-0 text-xs font-medium text-[#53627a] ${className ?? ""}`}>{label}{children}</label>;
}
