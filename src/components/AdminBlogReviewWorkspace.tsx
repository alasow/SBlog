"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AlertCircle, ArrowUpRight, Check, Clock3, FileText, LoaderCircle, MessageSquareText, Newspaper, RefreshCw, Send, Search, CalendarClock, Pencil, EyeOff, X, History } from "lucide-react";
import type { BlogDraft, BlogReviewEvent } from "@/lib/blog-draft-types";
import BlogMarkdownContent from "@/components/BlogMarkdownContent";

type PublicDraft = Omit<BlogDraft, "ownerEmail">;
type QueueFilter = "all" | "review" | "scheduled" | "published" | "changes_requested" | "draft" | "unpublished";
type EditFields = Pick<BlogDraft, "title" | "slug" | "category" | "summary" | "content" | "coverImageUrl">;

export default function AdminBlogReviewWorkspace() {
  const [drafts, setDrafts] = useState<PublicDraft[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<QueueFilter>("all");
  const [reviewNote, setReviewNote] = useState("");
  const [scheduleInput, setScheduleInput] = useState("");
  const [editFields, setEditFields] = useState<EditFields | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const selected = drafts.find((draft) => draft.id === selectedId) ?? null;
  const categories = useMemo(() => [...new Set(drafts.map((draft) => draft.category))].sort(), [drafts]);
  const counts = useMemo(() => ({
    review: drafts.filter((draft) => queueStatus(draft) === "review").length,
    scheduled: drafts.filter((draft) => queueStatus(draft) === "scheduled").length,
    published: drafts.filter((draft) => queueStatus(draft) === "published").length,
  }), [drafts]);
  const visibleDrafts = useMemo(() => drafts.filter((draft) => {
    const state = queueStatus(draft);
    if (statusFilter !== "all" && state !== statusFilter) return false;
    if (categoryFilter !== "all" && draft.category !== categoryFilter) return false;
    const term = search.trim().toLowerCase();
    return !term || `${draft.title} ${draft.summary} ${draft.category} ${draft.authorName} ${draft.slug}`.toLowerCase().includes(term);
  }), [drafts, statusFilter, categoryFilter, search]);

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/teacher/blog-drafts", { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Could not load the editorial queue.");
      const items = payload.drafts as PublicDraft[];
      setDrafts(items.sort((a, b) => {
        const rank = (draft: PublicDraft) => queueStatus(draft) === "review" ? 0 : queueStatus(draft) === "scheduled" ? 1 : 2;
        return rank(a) - rank(b) || b.updatedAt.localeCompare(a.updatedAt);
      }));
      setSelectedId((current) => items.some((item) => item.id === current) ? current : items.find((item) => queueStatus(item) === "review")?.id ?? items[0]?.id ?? "");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load the editorial queue.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void reload(); }, [reload]);

  async function actionRequest(action: "publish" | "request_changes" | "schedule" | "cancel_schedule" | "unpublish" | "edit", extra: { reviewNote?: string; scheduledAt?: string; edit?: EditFields } = {}) {
    if (!selected) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/teacher/blog-drafts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: selected.id, action, ...extra }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Could not update this article.");
      setNotice(actionNotice(action));
      setReviewNote("");
      setScheduleInput("");
      setEditFields(null);
      await reload();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "Could not update this article.");
    } finally {
      setBusy(false);
    }
  }

  function selectDraft(draft: PublicDraft) {
    setSelectedId(draft.id);
    setReviewNote(draft.reviewNote ?? "");
    setScheduleInput("");
    setEditFields(null);
    setNotice("");
  }

  function scheduleArticle() {
    const date = new Date(scheduleInput);
    if (!scheduleInput || Number.isNaN(date.getTime()) || date.getTime() <= Date.now()) {
      setError("Choose a future publish date and time.");
      return;
    }
    void actionRequest("schedule", { scheduledAt: date.toISOString(), reviewNote });
  }

  function saveArticleEdit() {
    if (!editFields || !editFields.title.trim() || !editFields.slug.trim() || !editFields.content.trim()) {
      setError("Add a title, URL slug, and article content before saving.");
      return;
    }
    void actionRequest("edit", { edit: editFields });
  }

  return <div className="space-y-5 px-4 py-5 sm:px-6 sm:py-6">
    <section className="flex flex-wrap items-end justify-between gap-4 rounded-lg border border-[#dbe4ef] bg-white px-5 py-5 shadow-sm">
      <div><div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#526f9a]"><Newspaper className="h-4 w-4" aria-hidden="true" />Editorial workflow</div><h1 className="mt-2 text-2xl font-semibold text-[#142039]">Blog review</h1><p className="mt-1 text-sm text-[#60718b]">Review, schedule, update, or withdraw articles from Sarmad Insights.</p></div>
      <div className="flex flex-wrap items-center gap-2"><Count icon={Clock3} label="Review" value={counts.review} /><Count icon={CalendarClock} label="Scheduled" value={counts.scheduled} /><Count icon={Check} label="Published" value={counts.published} /><button type="button" onClick={() => void reload()} title="Refresh queue" aria-label="Refresh review queue" className="grid h-9 w-9 place-items-center rounded-md border border-[#dbe4ef] bg-white text-[#536b8e] hover:bg-[#f6f9fe]"><RefreshCw className="h-4 w-4" aria-hidden="true" /></button></div>
    </section>
    {(error || notice) && <div role={error ? "alert" : "status"} className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm ${error ? "border-rose-200 bg-rose-50 text-rose-700" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>{error ? <AlertCircle className="h-4 w-4" aria-hidden="true" /> : <Check className="h-4 w-4" aria-hidden="true" />}{error || notice}</div>}
    <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(270px,0.78fr)_minmax(0,1.8fr)]">
      <aside className="min-w-0 rounded-lg border border-[#dbe4ef] bg-white shadow-sm">
        <div className="border-b border-[#e7edf4] px-4 py-3"><div className="flex items-center justify-between"><div><h2 className="text-sm font-semibold text-[#172033]">Articles</h2><p className="mt-0.5 text-xs text-[#6e7f98]">{visibleDrafts.length} shown · {drafts.length} total</p></div><FileText className="h-4 w-4 text-[#607b9f]" aria-hidden="true" /></div>
          <div className="mt-3 grid gap-2"><label className="relative block"><Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8290a5]" aria-hidden="true" /><input value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search articles" placeholder="Search title, author, topic…" className="h-9 w-full rounded-md border border-[#d7e0ec] bg-white pl-8 pr-3 text-xs outline-none focus:border-[#91a7cb]" /></label><div className="grid grid-cols-2 gap-2"><select aria-label="Filter by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as QueueFilter)} className="h-9 min-w-0 rounded-md border border-[#d7e0ec] bg-white px-2 text-xs text-[#53627a]"><option value="all">All statuses</option><option value="review">Awaiting review</option><option value="scheduled">Scheduled</option><option value="published">Published</option><option value="changes_requested">Changes requested</option><option value="draft">Drafts</option><option value="unpublished">Unpublished</option></select><select aria-label="Filter by category" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className="h-9 min-w-0 rounded-md border border-[#d7e0ec] bg-white px-2 text-xs text-[#53627a]"><option value="all">All topics</option>{categories.map((category) => <option key={category}>{category}</option>)}</select></div></div>
        </div>
        <div className="max-h-[650px] overflow-y-auto p-2">
          {loading ? <div className="flex items-center gap-2 px-3 py-6 text-sm text-[#667792]"><LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />Loading articles</div> : visibleDrafts.length === 0 ? <p className="px-3 py-6 text-sm text-[#667792]">No articles match these filters.</p> : visibleDrafts.map((draft) => <button key={draft.id} type="button" onClick={() => selectDraft(draft)} className={`mb-1 block w-full rounded-md border px-3 py-3 text-left ${draft.id === selectedId ? "border-[#c6d4ec] bg-[#eef3fb]" : "border-transparent hover:border-[#e4eaf2] hover:bg-[#f8faff]"}`}>
            <span className="flex items-start justify-between gap-2"><span className="min-w-0 truncate text-sm font-semibold text-[#172033]">{draft.title}</span><Status draft={draft} /></span><span className="mt-1 block truncate text-xs text-[#60718b]">{draft.category} · {draft.authorName}</span><span className="mt-2 block text-[11px] text-[#8592a5]">{queueStatus(draft) === "scheduled" && draft.scheduledAt ? `Goes live ${new Date(draft.scheduledAt).toLocaleString()}` : `Updated ${new Date(draft.updatedAt).toLocaleDateString()}`}</span>
          </button>)}
        </div>
      </aside>
      <section className="min-w-0 rounded-lg border border-[#dbe4ef] bg-white shadow-sm">
        {!selected ? <div className="grid min-h-[400px] place-items-center px-6 text-center text-sm text-[#687992]">{loading ? <LoaderCircle className="h-5 w-5 animate-spin" aria-label="Loading" /> : "Select an article to review."}</div> : <>
          <header className="border-b border-[#e7edf4] px-4 py-4 sm:px-5"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-wide text-[#607b9f]">{selected.category} · By {selected.authorName}</p><h2 className="mt-1 break-words text-xl font-semibold text-[#142039]">{selected.title}</h2><p className="mt-1 text-xs text-[#6e7f98]">/{selected.slug} · {selected.submittedAt ? `Submitted ${new Date(selected.submittedAt).toLocaleString()}` : `Updated ${new Date(selected.updatedAt).toLocaleString()}`}</p></div><Status draft={selected} /></div>{selected.summary && <p className="mt-3 max-w-3xl text-sm leading-6 text-[#52627b]">{selected.summary}</p>}</header>
          {editFields ? <div className="space-y-3 border-b border-[#e7edf4] bg-[#f8faff] p-4 sm:p-5"><div className="flex items-center justify-between"><h3 className="text-sm font-semibold text-[#172033]">Edit published article</h3><button type="button" onClick={() => setEditFields(null)} aria-label="Cancel edit" className="grid h-8 w-8 place-items-center rounded-md text-[#64748b] hover:bg-white"><X className="h-4 w-4" /></button></div><div className="grid gap-3 sm:grid-cols-2"><EditField label="Title" value={editFields.title} onChange={(title) => setEditFields({ ...editFields, title })} /><EditField label="URL slug" value={editFields.slug} onChange={(slug) => setEditFields({ ...editFields, slug })} /><EditField label="Topic" value={editFields.category} onChange={(category) => setEditFields({ ...editFields, category })} /><EditField label="Cover image URL" value={editFields.coverImageUrl ?? ""} onChange={(coverImageUrl) => setEditFields({ ...editFields, coverImageUrl })} /><label className="text-xs font-medium text-[#53627a] sm:col-span-2">Summary<textarea rows={2} value={editFields.summary} onChange={(event) => setEditFields({ ...editFields, summary: event.target.value })} className={editClass} /></label><label className="text-xs font-medium text-[#53627a] sm:col-span-2">Article body<textarea rows={12} value={editFields.content} onChange={(event) => setEditFields({ ...editFields, content: event.target.value })} className={`${editClass} font-mono`} /></label></div><div className="flex justify-end"><button type="button" disabled={busy} onClick={saveArticleEdit} className="inline-flex min-h-9 items-center gap-2 rounded-md bg-[#373dbb] px-3.5 text-sm font-semibold text-white hover:bg-[#2e34a4] disabled:opacity-50">{busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}Save published edits</button></div></div> : <article className="max-h-[430px] overflow-y-auto px-4 py-5 sm:px-7">{selected.coverImageUrl && <Image src={selected.coverImageUrl} alt="" width={1200} height={675} unoptimized className="mx-auto mb-5 aspect-[16/7] w-full max-w-3xl rounded-md object-cover" />}<BlogMarkdownContent content={selected.content} className="mx-auto max-w-3xl" /></article>}
          {queueStatus(selected) === "review" && <div className="space-y-3 border-t border-[#e7edf4] bg-[#f8faff] p-4 sm:p-5"><label className="block text-xs font-semibold text-[#52627b]">Editorial note<textarea value={reviewNote} onChange={(event) => setReviewNote(event.target.value)} rows={2} placeholder="Required when returning an article for revision" className={`${editClass} font-normal`} /></label><div className="flex flex-wrap items-end justify-between gap-3"><div className="flex items-end gap-2"><label className="text-xs font-semibold text-[#52627b]">Publish later<input type="datetime-local" value={scheduleInput} onChange={(event) => setScheduleInput(event.target.value)} className="mt-1 block h-9 rounded-md border border-[#d4deeb] bg-white px-2 text-xs font-normal text-[#172033] outline-none focus:border-[#7892bd]" /></label><button type="button" disabled={busy || !scheduleInput} onClick={scheduleArticle} className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#cbd6e5] bg-white px-3 text-xs font-semibold text-[#485b79] hover:bg-[#f4f7fc] disabled:opacity-50"><CalendarClock className="h-4 w-4" />Schedule</button></div><div className="flex flex-wrap justify-end gap-2"><button type="button" disabled={busy || !reviewNote.trim()} onClick={() => void actionRequest("request_changes", { reviewNote })} className="inline-flex min-h-9 items-center gap-2 rounded-md border border-[#cbd6e5] bg-white px-3.5 text-sm font-semibold text-[#485b79] hover:bg-[#f4f7fc] disabled:opacity-50"><MessageSquareText className="h-4 w-4" />Request changes</button><button type="button" disabled={busy} onClick={() => void actionRequest("publish")} className="inline-flex min-h-9 items-center gap-2 rounded-md bg-[#373dbb] px-3.5 text-sm font-semibold text-white hover:bg-[#2e34a4] disabled:opacity-50">{busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}Publish now</button></div></div></div>}
          {queueStatus(selected) === "scheduled" && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e7edf4] bg-[#f8faff] px-4 py-3"><p className="text-sm text-[#52627b]">Scheduled for <strong>{selected.scheduledAt ? new Date(selected.scheduledAt).toLocaleString() : "later"}</strong>. It remains private until then.</p><button type="button" disabled={busy} onClick={() => void actionRequest("cancel_schedule")} className="inline-flex min-h-9 items-center gap-2 rounded-md border border-[#cbd6e5] bg-white px-3 text-sm font-semibold text-[#485b79] hover:bg-[#f4f7fc] disabled:opacity-50">Cancel schedule</button></div>}
          {queueStatus(selected) === "published" && !editFields && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e7edf4] bg-[#f8faff] px-4 py-3"><Link href={`/insights/${selected.slug}`} target="_blank" className="inline-flex items-center gap-1 text-sm font-semibold text-[#373dbb] hover:underline">View public article<ArrowUpRight className="h-4 w-4" /></Link><div className="flex flex-wrap gap-2"><button type="button" onClick={() => setEditFields({ title: selected.title, slug: selected.slug, category: selected.category, summary: selected.summary, content: selected.content, coverImageUrl: selected.coverImageUrl })} className="inline-flex min-h-9 items-center gap-2 rounded-md border border-[#cbd6e5] bg-white px-3 text-sm font-semibold text-[#485b79] hover:bg-[#f4f7fc]"><Pencil className="h-4 w-4" />Edit article</button><button type="button" disabled={busy || !reviewNote.trim()} onClick={() => void actionRequest("unpublish", { reviewNote })} title="Add a reason in Editorial note before unpublishing" className="inline-flex min-h-9 items-center gap-2 rounded-md border border-rose-200 bg-white px-3 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"><EyeOff className="h-4 w-4" />Unpublish</button></div></div>}
          {selected.status === "published" && !editFields && <label className="block border-t border-[#e7edf4] px-4 py-3 text-xs font-semibold text-[#52627b]">Reason for unpublishing<textarea value={reviewNote} onChange={(event) => setReviewNote(event.target.value)} rows={2} placeholder="Required to withdraw this article" className={`${editClass} font-normal`} /></label>}
          <ReviewHistory events={selected.reviews ?? []} />
        </>}
      </section>
    </div>
  </div>;
}

function queueStatus(draft: PublicDraft): QueueFilter {
  if (draft.status === "published") return "published";
  if (draft.status === "submitted" && draft.scheduledAt) return "scheduled";
  if (draft.status === "submitted") return "review";
  if (draft.status === "changes_requested") return "changes_requested";
  if (draft.unpublishedAt) return "unpublished";
  return "draft";
}

function Status({ draft }: { draft: PublicDraft }) {
  const state = queueStatus(draft);
  const styles = state === "review" ? "bg-amber-50 text-amber-800" : state === "scheduled" ? "bg-sky-50 text-sky-800" : state === "published" ? "bg-emerald-50 text-emerald-800" : state === "changes_requested" ? "bg-rose-50 text-rose-800" : "bg-slate-100 text-slate-600";
  const labels: Record<QueueFilter, string> = { all: "All", review: "Review", scheduled: "Scheduled", published: "Live", changes_requested: "Revise", draft: "Draft", unpublished: "Unpublished" };
  return <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${styles}`}>{labels[state]}</span>;
}

function Count({ icon: Icon, label, value }: { icon: typeof Clock3; label: string; value: number }) {
  return <span className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-[#dbe4ef] bg-[#f6f9fe] px-2.5 text-xs font-semibold text-[#536b8e]"><Icon className="h-3.5 w-3.5" aria-hidden="true" />{label} <strong className="text-[#172033]">{value}</strong></span>;
}

function ReviewHistory({ events }: { events: BlogReviewEvent[] }) {
  return <details className="border-t border-[#e7edf4] px-4 py-3" open={events.length > 0}><summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-[#52627b]"><History className="h-4 w-4" aria-hidden="true" />Editorial history <span className="text-xs font-normal text-[#8290a5]">({events.length})</span></summary>{events.length === 0 ? <p className="mt-3 text-xs text-[#8290a5]">No review actions recorded.</p> : <ol className="mt-3 space-y-3 border-l border-[#dbe4ef] pl-4">{events.map((event) => <li key={event.id} className="relative"><span className="absolute -left-[20px] top-1 h-2 w-2 rounded-full bg-[#6b7dd1]" /><p className="text-xs font-semibold text-[#33445e]">{reviewActionLabel(event.action)} <span className="font-normal text-[#718096]">· {event.actorLabel}</span></p>{event.note && <p className="mt-1 text-xs leading-5 text-[#60718b]">{event.note}</p>}<time className="mt-1 block text-[10px] text-[#94a0b1]">{new Date(event.createdAt).toLocaleString()}</time></li>)}</ol>}</details>;
}

function reviewActionLabel(action: BlogReviewEvent["action"]) {
  return ({ submitted: "Submitted for review", changes_requested: "Changes requested", scheduled: "Publication scheduled", schedule_cancelled: "Schedule cancelled", published: "Published", unpublished: "Unpublished", edited: "Published article edited" })[action];
}

function actionNotice(action: string) {
  return ({ publish: "Article published to Sarmad Insights.", request_changes: "Feedback sent to the author.", schedule: "Article scheduled. It stays private until its publish time.", cancel_schedule: "Scheduled publication cancelled.", unpublish: "Article unpublished and removed from public Insights.", edit: "Published article updated." } as Record<string, string>)[action] ?? "Article updated.";
}

function EditField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label className="block text-xs font-medium text-[#53627a]">{label}<input value={value} onChange={(event) => onChange(event.target.value)} className={editClass} /></label>;
}

const editClass = "mt-1 block w-full rounded-md border border-[#d4deeb] bg-white px-3 py-2 text-sm font-normal text-[#172033] outline-none focus:border-[#7892bd] focus:ring-2 focus:ring-[#526f9a]/15";
