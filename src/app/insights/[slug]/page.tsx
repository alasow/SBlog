import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpenText, CalendarDays, Clock3, UserRound } from "lucide-react";
import { notFound } from "next/navigation";
import BlogMarkdownContent from "@/components/BlogMarkdownContent";
import InsightCommentsFeedback from "@/components/InsightCommentsFeedback";
import InsightShareButton from "@/components/InsightShareButton";
import { getPublishedBlogPost, getPublishedBlogPosts } from "@/lib/server/blogPublic";

export const dynamic = "force-dynamic";

export default async function InsightArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [post, posts] = await Promise.all([getPublishedBlogPost(slug), getPublishedBlogPosts()]);
  if (!post) notFound();

  const currentIndex = posts.findIndex((item) => item.slug === post.slug);
  const newer = currentIndex > 0 ? posts[currentIndex - 1] : undefined;
  const older = currentIndex >= 0 ? posts[currentIndex + 1] : undefined;
  const related = posts.filter((item) => item.slug !== post.slug && item.category === post.category).slice(0, 3);
  const wordCount = post.content.trim().split(/\s+/).filter(Boolean).length;
  const readMinutes = Math.max(1, Math.ceil(wordCount / 220));
  const headings = post.content.split("\n").flatMap((line) => {
    const match = line.match(/^(#{1,3})\s+(.+)$/);
    return match ? [{ title: match[2].trim(), id: headingId(match[2]), level: match[1].length }] : [];
  });
  const publishedDate = new Date(post.publishedAt ?? post.updatedAt).toLocaleDateString("en", { year: "numeric", month: "long", day: "numeric" });

  return <main className="min-h-[70vh] bg-[#f8faff] text-[#142039]">
    <div className="mx-auto max-w-7xl px-5 py-4 sm:px-8 lg:py-6">
      <Link href="/insights" className="inline-flex items-center gap-2 text-sm font-medium text-[#526f9a] transition hover:text-[#373dbb]"><ArrowLeft className="h-4 w-4" aria-hidden="true" />All insights</Link>

      <div className="mx-auto mt-4 grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,1fr)_250px] lg:gap-12"><header className="w-full text-center">
        <Link href={`/insights?topic=${encodeURIComponent(post.category)}`} className="inline-flex rounded-full border border-[#dce2ff] bg-[#eef0ff] px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-[#373dbb] hover:bg-[#e3e7ff]">{post.category}</Link>
        <h1 className="mt-3 text-xl font-semibold leading-tight text-[#111b31] sm:text-2xl lg:text-3xl">{post.title}</h1>
        {post.summary && <p className="mt-3 text-sm leading-6 text-[#596b85] sm:text-base">{post.summary}</p>}
      </header>
      </div>

      <div className="mx-auto mt-4 grid max-w-6xl gap-5 lg:grid-cols-[minmax(0,1fr)_250px] lg:gap-12">
        <div className="min-w-0"><div className="mb-2 flex justify-end"><InsightShareButton /></div>{post.coverImageUrl && <figure className="w-full overflow-hidden rounded-lg border border-[#dbe3ef] bg-white"><Image src={post.coverImageUrl} alt={`Cover image for ${post.title}`} width={1600} height={450} unoptimized priority className="aspect-[16/4.5] w-full object-cover" /></figure>}
          <div className="mt-3 flex flex-wrap items-center justify-end gap-x-4 gap-y-2 text-xs text-[#63748c] sm:text-sm">
            <span className="inline-flex items-center gap-2 font-medium text-[#34445c]"><span className="grid h-8 w-8 place-items-center rounded-full bg-[#e8ebff] text-[#373dbb]"><UserRound className="h-4 w-4" aria-hidden="true" /></span>{post.authorName}</span>
            <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4" aria-hidden="true" />{publishedDate}</span>
            <span className="inline-flex items-center gap-1.5"><Clock3 className="h-4 w-4" aria-hidden="true" />{readMinutes} min read</span>
          </div>
        </div>
        <div className="min-w-0 lg:col-start-1 lg:row-start-2">
            <article className="rounded-lg border border-[#e0e7f1] bg-white px-5 py-7 sm:px-9 sm:py-10">
              <BlogMarkdownContent content={post.content} className="insight-article-content" />
              <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-[#e8edf4] pt-5">
                <div><p className="text-xs font-semibold uppercase tracking-wide text-[#78879b]">Filed under</p><Link href={`/insights?topic=${encodeURIComponent(post.category)}`} className="mt-1 inline-flex rounded-full bg-[#f0f3f8] px-3 py-1 text-sm font-medium text-[#52627b] hover:bg-[#e7ebf7]">{post.category}</Link></div>
                <Link href="/insights" className="inline-flex items-center gap-2 text-sm font-semibold text-[#373dbb] hover:underline">More from Sarmad Insights<ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link>
              </div>
            </article>

            <section className="mt-6 grid gap-3 sm:grid-cols-2" aria-label="Article navigation">
              <ArticleNav post={newer} direction="previous" />
              <ArticleNav post={older} direction="next" />
            </section>

            <InsightCommentsFeedback slug={post.slug} title={post.title} />

            {related.length > 0 && <section className="mt-10"><div className="mb-4 flex items-end justify-between border-b border-[#dfe6f1] pb-3"><div><p className="text-xs font-semibold uppercase tracking-wide text-[#526f9a]">Keep exploring</p><h2 className="mt-1 text-xl font-semibold">More in {post.category}</h2></div><Link href={`/insights?topic=${encodeURIComponent(post.category)}`} className="text-sm font-semibold text-[#373dbb] hover:underline">View topic</Link></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{related.map((item) => <Link key={item.id} href={`/insights/${item.slug}`} className="group rounded-lg border border-[#dbe3ef] bg-white p-4 transition hover:border-[#b9c5e3] hover:shadow-sm"><span className="text-xs font-semibold uppercase tracking-wide text-[#526f9a]">{item.category}</span><h3 className="mt-2 line-clamp-3 font-semibold leading-6 text-[#172033] group-hover:text-[#373dbb]">{item.title}</h3><p className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#373dbb]">Read article<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></p></Link>)}</div></section>}
        </div>
      <aside className="space-y-4 pt-3 lg:col-start-2 lg:row-start-2 lg:sticky lg:top-24 lg:self-start lg:pt-0">
        <section className="rounded-lg border border-[#dbe3ef] bg-white p-5"><div className="flex items-center gap-2"><BookOpenText className="h-4 w-4 text-[#373dbb]" aria-hidden="true" /><h2 className="text-sm font-semibold">In this article</h2></div>{headings.length ? <nav aria-label="Article contents" className="mt-4 space-y-1.5">{headings.map((heading, index) => <a key={`${heading.id}-${index}`} href={`#${heading.id}`} className={`block rounded px-2 py-1.5 text-sm leading-5 text-[#5a6b84] transition hover:bg-[#f2f4ff] hover:text-[#373dbb] ${heading.level > 1 ? "ml-2" : ""}`}>{heading.title}</a>)}</nav> : <p className="mt-3 text-sm text-[#718096]">A focused read, from start to finish.</p>}</section>
        <section className="rounded-lg border border-[#dbe3ef] bg-[#eef2ff] p-5"><p className="text-xs font-semibold uppercase tracking-wide text-[#373dbb]">About the author</p><div className="mt-3 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-white text-sm font-semibold text-[#373dbb]">{initials(post.authorName)}</span><div><p className="text-sm font-semibold text-[#172033]">{post.authorName}</p><p className="mt-0.5 text-xs text-[#687891]">Sarmad contributor</p></div></div></section>
      </aside></div>

    </div>
  </main>;
}

function ArticleNav({ post, direction }: { post?: { slug: string; title: string }; direction: "previous" | "next" }) {
  if (!post) return <div className="min-h-24 rounded-lg border border-dashed border-[#d7dfeb] bg-white/70 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-[#8a97aa]">{direction === "previous" ? "Previous article" : "Next article"}</p><p className="mt-2 text-sm text-[#8a97aa]">You’re at the {direction === "previous" ? "newest" : "oldest"} article.</p></div>;
  const isPrevious = direction === "previous";
  return <Link href={`/insights/${post.slug}`} className="group min-h-24 rounded-lg border border-[#dbe3ef] bg-white p-4 transition hover:border-[#b8c5df] hover:shadow-sm"><p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#60728b]">{isPrevious && <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />}{isPrevious ? "Previous article" : "Next article"}{!isPrevious && <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}</p><p className="mt-2 line-clamp-2 text-sm font-semibold leading-5 text-[#172033] group-hover:text-[#373dbb]">{post.title}</p></Link>;
}

function headingId(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-");
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "S";
}
