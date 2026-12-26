"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";

type Comment = { id: string; article_id: string; title: string; slug: string; reader_name: string; message: string; reply: string | null; hidden: boolean; read_at: string | null; created_at: string };
type Reaction = { id: string; title: string; reaction: string; count: number };

export default function BlogFeedbackInbox({ admin = false }: { admin?: boolean }) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [reactions, setReactions] = useState<Reaction[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState("");
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const res = await fetch("/api/blog-feedback?inbox=1", { cache: "no-store" });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Could not load feedback.");
    setComments(data.comments); setReactions(data.reactions);
  }, []);
  useEffect(() => { void load().catch(e => setError(e.message)).finally(() => setLoading(false)); }, [load]);
  async function update(id: string, action: string) {
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/blog-feedback", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, action, reply }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed.");
      if (action === "reply") { setSelected(""); setReply(""); }
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Update failed."); }
    finally { setBusy(false); }
  }
  const articles = Array.from(new Map([...comments.map(c => ({ id: c.article_id, title: c.title })), ...reactions].map(a => [a.id, a])).values());
  return <div className="mx-auto max-w-5xl space-y-4 px-4 py-6 sm:px-7"><div><p className="text-xs font-semibold uppercase tracking-wide text-[#526b98]">Blogs</p><h1 className="mt-1 text-2xl font-semibold text-[#142039]">Comments &amp; Feedback</h1><p className="mt-1 text-sm text-[#60718b]">{admin ? "Moderate reader conversations across blogs." : "Read reader responses and reply to comments on your articles."} · {comments.filter(c => !c.read_at).length} unread</p></div>
    {error && <div role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">{error} <button onClick={() => { setError(""); void load().catch(e => setError(e.message)); }} className="ml-2 underline">Retry</button></div>}
    {loading ? <p className="text-sm text-[#60718b]">Loading feedback...</p> : articles.length === 0 ? <p className="rounded-lg border border-[#dbe3ef] bg-white p-5 text-sm text-[#60718b]">No reader feedback yet.</p> : articles.map(({ id, title }) => <section key={id} className="rounded-lg border border-[#dbe3ef] bg-white p-5"><h2 className="flex items-center gap-2 font-semibold text-[#172033]" ><MessageCircle className="h-4 w-4 text-[#373dbb]" />{title}</h2>
      <p className="mt-2 text-xs text-[#60718b]">Helpful: {reactions.filter(r => r.id === id && r.reaction === "helpful").reduce((n, r) => n + r.count, 0)} · Not helpful: {reactions.filter(r => r.id === id && r.reaction === "needs-work").reduce((n, r) => n + r.count, 0)}</p>
      <div className="mt-3 divide-y divide-[#e5eaf2]">{comments.filter(c => c.article_id === id).map(c => <article key={c.id} className="py-3"><p className="text-sm font-semibold text-[#172033]">{c.reader_name} {!c.read_at && <span className="ml-1 rounded bg-[#eef0ff] px-2 py-0.5 text-xs text-[#373dbb]">Unread</span>} {c.hidden && <span className="text-xs text-amber-700">Hidden</span>}</p><p className="text-xs text-[#718096]">{new Date(c.created_at).toLocaleString()}</p><p className="mt-2 whitespace-pre-wrap text-sm text-[#43516a]">{c.message}</p>{c.reply && <p className="mt-2 rounded bg-[#f0f3ff] p-2 text-sm">Reply: {c.reply}</p>}
        <div className="mt-2 flex flex-wrap gap-3 text-xs font-semibold text-[#373dbb]">{!admin && <button disabled={busy} onClick={() => { setSelected(c.id); setReply(c.reply ?? ""); }}>Reply</button>}{!admin && !c.read_at && <button disabled={busy} onClick={() => void update(c.id, "read")}>Mark read</button>}{admin && <button disabled={busy} onClick={() => void update(c.id, c.hidden ? "restore" : "hide")}>{c.hidden ? "Restore" : "Hide comment"}</button>}</div>
        {selected === c.id && <form className="mt-3" onSubmit={e => { e.preventDefault(); void update(c.id, "reply"); }}><textarea value={reply} onChange={e => setReply(e.target.value)} maxLength={1200} required aria-label="Author reply" className="w-full rounded-md border border-[#cbd7e7] p-2 text-sm" /><button disabled={busy || !reply.trim()} className="rounded-md bg-[#373dbb] px-3 py-2 text-xs font-semibold text-white">Save reply</button> <button type="button" onClick={() => setSelected("")} className="text-xs">Cancel</button></form>}
      </article>)}</div></section>)}
  </div>;
}
