"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Check, ExternalLink, Globe, Newspaper, Send } from "lucide-react";
import type { BlogSite } from "@/lib/blog-site-policy";

const input = "mt-1 w-full rounded-md border border-[#cbd7e7] bg-white px-3 py-2 text-sm text-[#172033] outline-none focus:border-[#555bc8]";

export default function BlogSitesWorkspace({ admin = false, studioHref }: { admin?: boolean; studioHref?: string }) {
  const [sites, setSites] = useState<BlogSite[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/blog-sites", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load sites.");
      setSites(data.sites);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load sites."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  async function send(method: "POST" | "PATCH", body: object) {
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/blog-sites", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Request failed.");
      setMessage(method === "POST" ? "Request sent to the admin team." : "Review saved.");
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Request failed."); }
    finally { setBusy(false); }
  }
  const site = sites[0];
  const editing = !site || site.status === "changes_requested";
  return <div className="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-7">
    <div><p className="text-xs font-semibold uppercase tracking-wide text-[#526b98]">{admin ? "Editorial administration" : "Publishing workspace"}</p>
      <h1 className="mt-1 text-2xl font-semibold text-[#142039]">{admin ? "Blog site requests" : "My blog site"}</h1>
      <p className="mt-1 text-sm text-[#60718b]">{admin ? "Review site identity and ownership before activating a public blog." : "Request your own Sarmad address, then publish articles through editorial review."}</p></div>
    {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    {message && <p role="status" className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
    {loading ? <p className="text-sm text-[#60718b]">Loading sites...</p> : admin ? <div className="space-y-3">
      {sites.length === 0 && <p className="rounded-lg border bg-white p-5 text-sm text-[#60718b]">No site requests yet.</p>}
      {sites.map((item) => <section key={item.id} className="rounded-lg border border-[#dbe3ef] bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-semibold text-[#172033]">{item.title}</h2><p className="text-sm text-[#60718b]">{item.slug}.sarmad.so · {item.ownerName}</p></div><span className="rounded-md bg-[#eef1fa] px-2.5 py-1 text-xs font-semibold text-[#435887]">{item.status.replace("_", " ")}</span></div>
        <p className="mt-3 text-sm text-[#43516a]">{item.description}</p>
        {item.reviewNote && <p className="mt-2 text-sm text-[#60718b]">Review: {item.reviewNote}</p>}
        {item.status === "pending" && <div className="mt-4 space-y-2"><label className="block text-xs font-semibold text-[#53627a]">Review feedback<input value={notes[item.id] ?? ""} maxLength={2000} onChange={(e) => setNotes({ ...notes, [item.id]: e.target.value })} className={input} placeholder="Required when requesting changes" /></label>
          <div className="flex flex-wrap gap-2"><button disabled={busy} onClick={() => void send("PATCH", { id: item.id, decision: "approved", note: notes[item.id] })} className="rounded-md bg-[#373dbb] px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"><Check className="mr-1 inline h-4 w-4" />Approve site</button>
            <button disabled={busy || !notes[item.id]?.trim()} onClick={() => void send("PATCH", { id: item.id, decision: "changes_requested", note: notes[item.id] })} className="rounded-md border border-[#cbd7e7] px-3 py-2 text-sm font-semibold text-[#43516a] disabled:opacity-50">Request changes</button></div></div>}
      </section>)}
    </div> : <>
      {site && <section className="rounded-lg border border-[#dbe3ef] bg-white p-5"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-md bg-[#eef0ff] text-[#373dbb]"><Globe className="h-5 w-5" /></span><div><h2 className="font-semibold text-[#172033]">{site.title}</h2><p className="text-sm text-[#60718b]">{site.slug}.sarmad.so</p></div></div>
        <p className="mt-3 text-sm text-[#43516a]">{site.status === "approved" ? "Approved. Your starter site is ready; published articles will appear automatically." : site.status === "pending" ? "Awaiting admin approval." : `Changes requested: ${site.reviewNote ?? "Please revise your request."}`}</p>
        {site.status === "approved" && <div className="mt-3 flex flex-wrap gap-3"><Link href={`/blog-sites/${site.slug}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#373dbb]"><ExternalLink className="h-4 w-4" />Preview site</Link>{studioHref && <Link href={studioHref} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#373dbb]"><Newspaper className="h-4 w-4" />Open Blog Studio</Link>}</div>}
      </section>}
      {editing && <form key={site?.updatedAt ?? "new"} onSubmit={(e) => { e.preventDefault(); const data = new FormData(e.currentTarget); void send("POST", { slug: String(data.get("slug")).toLowerCase(), title: data.get("title"), description: data.get("description") }); }} className="space-y-3 rounded-lg border border-[#dbe3ef] bg-white p-5">
        <h2 className="font-semibold text-[#172033]">{site ? "Revise request" : "Request a blog site"}</h2>
        <label className="block text-sm font-medium text-[#43516a]">Site title<input name="title" required minLength={3} maxLength={100} defaultValue={site?.title} className={input} placeholder="e.g. Learning Notes" /></label>
        <label className="block text-sm font-medium text-[#43516a]">Site address<div className="flex items-baseline gap-1"><input name="slug" required minLength={3} maxLength={63} pattern="[a-z0-9]([a-z0-9-]*[a-z0-9])?" defaultValue={site?.slug} className={input} placeholder="learning-notes" /><span className="shrink-0 text-sm text-[#60718b]">.sarmad.so</span></div></label>
        <label className="block text-sm font-medium text-[#43516a]">About the site<textarea name="description" required minLength={20} maxLength={500} rows={3} defaultValue={site?.description} className={input} placeholder="Describe the audience and topics for your blog." /></label>
        <button disabled={busy} className="inline-flex items-center gap-2 rounded-md bg-[#373dbb] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"><Send className="h-4 w-4" />Submit for approval</button>
      </form>}
    </>}
  </div>;
}
