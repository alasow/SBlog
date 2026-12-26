import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import SarmadLogo from "@/components/SarmadLogo";
import BlogMarkdownContent from "@/components/BlogMarkdownContent";
import InsightCommentsFeedback from "@/components/InsightCommentsFeedback";
import { blogSiteFromHost, validBlogSiteSlug } from "@/lib/blog-site-policy";
import { getApprovedBlogSite } from "@/lib/server/blogSiteStore";
import { listBlogDrafts } from "@/lib/server/blogDraftStore";

export const dynamic = "force-dynamic";

export default async function SiteArticle({ params }: { params: Promise<{ site: string; slug: string }> }) {
  const { site: siteSlug, slug } = await params;
  if (!validBlogSiteSlug(siteSlug)) notFound();
  const site = await getApprovedBlogSite(siteSlug);
  if (!site) notFound();
  const post = (await listBlogDrafts()).find((item) => item.siteId === site.id && item.slug === slug && item.status === "published");
  if (!post) notFound();
  const base = blogSiteFromHost((await headers()).get("host")) === siteSlug ? "" : `/blog-sites/${siteSlug}`;
  return <main className="min-h-[75vh] bg-[#f5f7fc] text-[#142039]"><header className="flex items-center justify-between border-b border-[#dbe3ef] bg-white px-5 py-4"><SarmadLogo variant="light" /><span className="text-sm text-[#60718b]">{site.title}</span></header>
    <article className="mx-auto max-w-3xl px-5 py-8"><Link href={base || "/"} className="inline-flex items-center gap-2 text-sm text-[#526b98]"><ArrowLeft className="h-4 w-4" />Back to blog</Link><p className="mt-5 text-xs font-semibold uppercase text-[#526b98]">{post.category}</p><h1 className="mt-2 text-3xl font-semibold">{post.title}</h1><p className="mt-2 text-sm text-[#60718b]">{post.authorName}</p><div className="mt-5 rounded-lg border border-[#dbe3ef] bg-white p-5 sm:p-8"><BlogMarkdownContent content={post.content} /></div><InsightCommentsFeedback slug={post.slug} title={post.title} signInHref={base === "" ? `https://sarmad.so/login?callbackUrl=${encodeURIComponent(`/insights/${post.slug}`)}` : `/login?callbackUrl=${encodeURIComponent(`/insights/${post.slug}`)}`} /></article></main>;
}
