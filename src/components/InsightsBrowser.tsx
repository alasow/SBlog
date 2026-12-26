"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BookOpenText, CalendarDays, Search } from "lucide-react";
import type { BlogPublicPost } from "@/lib/server/blogPublic";

export default function InsightsBrowser({ posts, initialTopic }: { posts: BlogPublicPost[]; initialTopic?: string }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(initialTopic || "all");
  const categories = useMemo(() => [...new Set(posts.map((post) => post.category).filter(Boolean))].sort(), [posts]);
  const filtered = useMemo(() => posts.filter((post) => {
    if (category !== "all" && post.category !== category) return false;
    const term = search.trim().toLowerCase();
    return !term || `${post.title} ${post.summary} ${post.content} ${post.category} ${post.authorName}`.toLowerCase().includes(term);
  }), [posts, search, category]);
  const featured = filtered[0];
  const stories = filtered.slice(1);

  return <div className="mt-0">
    <section className="grid gap-3 border-y border-[#dfe6f1] py-3 sm:grid-cols-[minmax(0,1fr)_190px] sm:items-center">
      <label className="relative block"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7b8aa1]" aria-hidden="true" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search articles, authors, or topics" aria-label="Search Insights articles" className="h-11 w-full rounded-md border border-[#d7e0ec] bg-white pl-10 pr-3 text-sm text-[#142039] outline-none placeholder:text-[#8896aa] focus:border-[#7d8fcb] focus:ring-2 focus:ring-[#373dbb]/10" /></label>
      <label className="sr-only" htmlFor="insights-topic">Filter by topic</label><select id="insights-topic" aria-label="Filter Insights by topic" value={category} onChange={(event) => setCategory(event.target.value)} className="h-11 w-full rounded-md border border-[#d7e0ec] bg-white px-3 text-sm text-[#465771] outline-none focus:border-[#7d8fcb] focus:ring-2 focus:ring-[#373dbb]/10"><option value="all">All topics</option>{categories.map((item) => <option key={item}>{item}</option>)}</select>
    </section>

    {filtered.length === 0 ? <section className="mt-5 rounded-lg border border-[#dbe3ef] bg-white px-6 py-12 text-center"><BookOpenText className="mx-auto h-8 w-8 text-[#7988a0]" aria-hidden="true" /><h2 className="mt-3 text-lg font-semibold text-[#142039]">{posts.length ? "No matching articles" : "New stories are on the way"}</h2><p className="mt-1 text-sm text-[#65748b]">{posts.length ? "Try a different search or topic." : "Sarmad community stories will appear here after editorial review."}</p>{(search || category !== "all") && <button type="button" onClick={() => { setSearch(""); setCategory("all"); }} className="mt-4 text-sm font-semibold text-[#373dbb] hover:underline">Clear filters</button>}</section> : <>
      <div className="mt-2 grid gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="min-w-0">
          <div className="mb-2 flex items-center justify-end gap-3"><p className="whitespace-nowrap text-sm text-[#65748b]">{filtered.length} {filtered.length === 1 ? "published article" : "published articles"}</p>{(search || category !== "all") && <button type="button" onClick={() => { setSearch(""); setCategory("all"); }} className="whitespace-nowrap text-sm font-medium text-[#373dbb] hover:underline">Clear filters</button>}</div>
          <FeaturedStory post={featured} />
          {stories.length > 0 && <section className="mt-9"><div className="mb-4 flex items-end justify-between border-b border-[#dfe6f1] pb-3"><h2 className="text-xl font-semibold text-[#142039]">Recently published</h2><span className="text-sm text-[#718096]">{stories.length} more</span></div><div className="grid gap-x-5 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">{stories.map((post) => <StoryCard key={post.id} post={post} />)}</div></section>}
        </div>
        <aside className="space-y-5 lg:pt-1">
          <section className="rounded-lg border border-[#dbe3ef] bg-white p-5"><h2 className="text-sm font-semibold text-[#142039]">Explore topics</h2><p className="mt-1 text-xs leading-5 text-[#718096]">Browse ideas by subject.</p><div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={() => setCategory("all")} className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${category === "all" ? "border-[#373dbb] bg-[#373dbb] text-white" : "border-[#dbe3ef] bg-white text-[#53627a] hover:border-[#aebce0] hover:text-[#373dbb]"}`}>All topics</button>{categories.map((item) => <button type="button" key={item} onClick={() => setCategory(item)} className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${category === item ? "border-[#373dbb] bg-[#373dbb] text-white" : "border-[#dbe3ef] bg-white text-[#53627a] hover:border-[#aebce0] hover:text-[#373dbb]"}`}>{item}</button>)}</div></section>
          <section className="rounded-lg border border-[#dbe3ef] bg-[#eef2ff] p-5"><p className="text-xs font-semibold uppercase tracking-wide text-[#373dbb]">From our community</p><h2 className="mt-2 text-base font-semibold leading-6 text-[#142039]">Ideas worth sharing make learning stronger.</h2><p className="mt-2 text-sm leading-6 text-[#5e6e87]">Discover practical knowledge and perspectives from Sarmad authors.</p></section>
        </aside>
      </div>
    </>}
  </div>;
}

function FeaturedStory({ post }: { post: BlogPublicPost }) {
  return <article className="overflow-hidden rounded-lg border border-[#dbe3ef] bg-white">
    <Link href={`/insights/${post.slug}`} aria-label={`Read ${post.title}`} className="group grid h-full md:grid-cols-[220px_minmax(0,1fr)]">
      <div className="relative aspect-[16/10] overflow-hidden bg-[#e9edff] md:aspect-auto md:min-h-[220px]">{post.coverImageUrl ? <Image src={post.coverImageUrl} alt="" fill unoptimized sizes="(max-width: 768px) 100vw, 220px" className="object-cover transition duration-500 group-hover:scale-[1.02]" /> : <div className="absolute inset-0 flex items-center justify-center bg-[linear-gradient(135deg,#e9edff,#dce6fa_55%,#d6f0e8)]"><BookOpenText className="h-14 w-14 text-[#373dbb]/55" aria-hidden="true" /></div>}</div>
      <div className="flex min-w-0 flex-col justify-center p-4 sm:p-5"><div className="flex justify-end"><span className="rounded-full bg-[#eef0ff] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#373dbb]">Featured</span></div><h2 className="mt-2 text-xl font-semibold leading-tight text-[#142039] group-hover:text-[#373dbb]">{post.title}</h2>{post.summary && <p className="mt-2 line-clamp-2 text-[13px] leading-5 text-[#5e6e87]">{post.summary}</p>}<StoryMeta post={post} compact /><div className="mt-3 flex items-center justify-between gap-3"><span className="inline-flex items-center gap-2 text-sm font-semibold text-[#373dbb]">Read the story<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" /></span><span className="truncate rounded-full bg-[#f1f4f9] px-2.5 py-1 text-xs font-medium text-[#526f9a]">{post.category}</span></div></div>
    </Link>
  </article>;
}

function StoryCard({ post }: { post: BlogPublicPost }) {
  const summary = post.summary || post.content.replace(/[#>*_`|\[\]()]/g, " ").replace(/\s+/g, " ").trim().slice(0, 150);
  return <article className="group h-full min-w-0"><Link href={`/insights/${post.slug}`} className="flex h-full flex-col"><div className="relative aspect-[16/9] w-full overflow-hidden rounded-md bg-[#edf1f8]">{post.coverImageUrl ? <Image src={post.coverImageUrl} alt="" fill unoptimized sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 30vw" className="object-cover transition duration-500 group-hover:scale-[1.03]" /> : <div className="absolute inset-0 flex items-center justify-center bg-[linear-gradient(135deg,#edf1f8,#e4eaff)]"><BookOpenText className="h-9 w-9 text-[#7181c8]" aria-hidden="true" /></div>}</div><p className="mt-3 text-xs font-semibold uppercase tracking-wide text-[#526f9a]">{post.category}</p><h3 className="mt-1.5 line-clamp-2 min-h-12 text-lg font-semibold leading-6 text-[#142039] group-hover:text-[#373dbb]">{post.title}</h3><p className="mt-2 line-clamp-2 min-h-10 text-[13px] leading-5 text-[#61718a]">{summary}</p><div className="mt-auto pt-3"><StoryMeta post={post} compact /></div></Link></article>;
}

function StoryMeta({ post, compact = false }: { post: BlogPublicPost; compact?: boolean }) {
  return <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#718096] ${compact ? "mt-3" : "mt-5"}`}><span className="font-medium text-[#465771]">{post.authorName}</span><span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />{new Date(post.publishedAt ?? post.updatedAt).toLocaleDateString()}</span></div>;
}
