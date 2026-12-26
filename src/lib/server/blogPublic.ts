import { listBlogDrafts } from "@/lib/server/blogDraftStore";
import type { BlogDraft } from "@/lib/blog-draft-types";
import { isPublicBlogPost } from "@/lib/blog-workflow-policy";
import insightsSampleArticles from "@/data/insights-sample-articles";

export type BlogPublicPost = Pick<BlogDraft, "id" | "title" | "slug" | "category" | "summary" | "coverImageUrl" | "content" | "authorName" | "createdAt" | "updatedAt" | "publishedAt">;

export async function getPublishedBlogPosts() {
  const drafts = await listBlogDrafts();
  const published = drafts.filter(isPublicBlogPost).map(({ id, title, slug, category, summary, coverImageUrl, content, authorName, createdAt, updatedAt, publishedAt }) => ({ id, title, slug, category, summary, coverImageUrl, content, authorName, createdAt, updatedAt, publishedAt }));
  const posts = process.env.NODE_ENV === "development"
    ? [...published, ...insightsSampleArticles.filter((sample) => !published.some((post) => post.slug === sample.slug))]
    : published;
  return posts.sort((a, b) => (b.publishedAt ?? b.updatedAt).localeCompare(a.publishedAt ?? a.updatedAt));
}

export async function getPublishedBlogPost(slug: string) {
  const posts = await getPublishedBlogPosts();
  return posts.find((post) => post.slug === slug) ?? null;
}
