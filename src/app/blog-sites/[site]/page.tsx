import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen } from "lucide-react";
import SarmadLogo from "@/components/SarmadLogo";
import { blogSiteFromHost, validBlogSiteSlug } from "@/lib/blog-site-policy";
import { getApprovedBlogSite } from "@/lib/server/blogSiteStore";
import { listBlogDrafts } from "@/lib/server/blogDraftStore";

export const dynamic = "force-dynamic";

export default async function BlogSitePage({ params }: { params: Promise<{ site: string }> }) {
  const { site: slug } = await params;
  if (!validBlogSiteSlug(slug)) notFound();
  const site = await getApprovedBlogSite(slug);
  if (!site) notFound();
  const posts = (await listBlogDrafts()).filter((post) => post.siteId === site.id && post.status === "published");
  const base = blogSiteFromHost((await headers()).get("host")) === slug ? "" : `/blog-sites/${slug}`;
  return <main className="min-h-[75vh] bg-[#f5f7fc] text-[#142039]"><header className="flex items-center justify-between border-b border-[#dbe3ef] bg-white px-5 py-4 sm:px-10"><SarmadLogo variant="light" /><span className="text-sm text-[#60718b]">Sarmad Blogs</span></header>
    <div className="mx-auto max-w-5xl px-5 py-8 sm:py-12"><section className="rounded-xl border border-[#dbe3ef] bg-white p-6 sm:p-9"><p className="text-xs font-semibold uppercase tracking-wide text-[#526b98]">Independent blog</p><h1 className="mt-2 text-3xl font-semibold">{site.title}</h1><p className="mt-3 max-w-2xl leading-7 text-[#53627a]">{site.description}</p><p className="mt-4 text-sm text-[#60718b]">By {site.ownerName}</p></section>
      <section className="mt-8"><h2 className="text-xl font-semibold">Latest articles</h2>{posts.length ? <div className="mt-4 grid gap-3 sm:grid-cols-2">{posts.map((post) => <Link key={post.id} href={`${base}/posts/${post.slug}`} className="rounded-lg border border-[#dbe3ef] bg-white p-5 hover:border-[#aebbe2]"><p className="text-xs font-semibold text-[#526b98]">{post.category}</p><h3 className="mt-2 font-semibold">{post.title}</h3><p className="mt-1 text-sm text-[#53627a]">{post.summary}</p><span className="mt-3 inline-flex items-center gap-1 text-sm text-[#373dbb]">Read article <ArrowRight className="h-4 w-4" /></span></Link>)}</div> : <div className="mt-4 rounded-lg border border-[#dbe3ef] bg-white p-6"><BookOpen className="h-5 w-5 text-[#526b98]" /><p className="mt-2 font-medium">Articles are coming soon</p><p className="mt-1 text-sm text-[#60718b]">New published stories will appear here.</p></div>}</section></div></main>;
}
