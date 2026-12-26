"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { MessageCircle, Send, ThumbsUp, ThumbsDown } from "lucide-react";

type Comment = { id: string; reader_name: string; message: string; reply: string | null; created_at: string };
type Reaction = "helpful" | "needs-work";

export default function InsightCommentsFeedback({ slug, title, signInHref = "/login" }: { slug: string; title: string; signInHref?: string }) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [reaction, setReaction] = useState<Reaction | null>(null);
  const [signedIn, setSignedIn] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const res = await fetch(`/api/blog-feedback?slug=${encodeURIComponent(slug)}`, { cache: "no-store" });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Feedback unavailable.");
    setComments(data.comments); setCounts(data.counts); setReaction(data.reaction); setSignedIn(data.signedIn);
  }, [slug]);
  useEffect(() => { void load().catch(e => setError(e.message)); }, [load]);
  async function send(input: { message?: string; reaction?: Reaction }) {
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/blog-feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug, ...input }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save feedback.");
      if (input.message) setMessage("");
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not save feedback."); }
    finally { setBusy(false); }
  }
  return <section className="mt-8 rounded-lg border border-[#dbe3ef] bg-white p-5 sm:p-7"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-lg bg-[#eef0ff] text-[#373dbb]"><MessageCircle className="h-5 w-5" /></span><div><h2 className="text-xl font-semibold text-[#142039]">Join the conversation</h2><p className="text-sm text-[#65748b]">Discuss {title} with the author and readers.</p></div></div>
    <div className="mt-4 flex flex-wrap items-center gap-2"><span className="text-sm font-medium">Helpful?</span>{([['helpful', ThumbsUp, 'Yes'], ['needs-work', ThumbsDown, 'Not yet']] as const).map(([value, Icon, label]) => <button key={value} disabled={!signedIn || busy} aria-pressed={reaction === value} onClick={() => void send({ reaction: value })} className={`inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm ${reaction === value ? 'border-[#777bd0] bg-[#eef0ff] text-[#373dbb]' : 'border-[#dbe3ef]'}`}><Icon className="h-4 w-4" />{label} {counts[value] ?? 0}</button>)}</div>
    {signedIn ? <form className="mt-5" onSubmit={e => { e.preventDefault(); void send({ message: message.trim() }); }}><textarea aria-label="Comment" value={message} onChange={e => setMessage(e.target.value)} maxLength={1200} required rows={3} placeholder="Add a comment..." className="w-full rounded-md border border-[#dbe3ef] p-3 text-sm" /><button disabled={busy || !message.trim()} className="mt-2 inline-flex items-center gap-2 rounded-md bg-[#373dbb] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"><Send className="h-4 w-4" />Post comment</button></form> : <p className="mt-4 text-sm text-[#65748b]"><Link href={signInHref} className="font-semibold text-[#373dbb]">Sign in to comment or react</Link></p>}
    {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
    <div className="mt-5 space-y-3">{comments.map(c => <article key={c.id} className="rounded-md border border-[#e1e7f0] p-4"><p className="text-sm font-semibold">{c.reader_name} <span className="font-normal text-[#718096]">· {new Date(c.created_at).toLocaleDateString()}</span></p><p className="mt-2 whitespace-pre-wrap text-sm text-[#43516a]">{c.message}</p>{c.reply && <div className="mt-3 rounded-md bg-[#f0f3ff] p-3 text-sm"><strong>Author reply</strong><p className="mt-1 whitespace-pre-wrap">{c.reply}</p></div>}</article>)}</div>
  </section>;
}
