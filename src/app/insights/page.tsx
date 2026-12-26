import { Newspaper } from "lucide-react";
import { getPublishedBlogPosts } from "@/lib/server/blogPublic";
import InsightsBrowser from "@/components/InsightsBrowser";

export const dynamic = "force-dynamic";

export default async function InsightsPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const [posts, params] = await Promise.all([getPublishedBlogPosts(), searchParams]);
  return <main className="min-h-[70vh] bg-[#f8faff] text-[#142039]">
    <div className="mx-auto max-w-6xl px-5 pb-8 pt-0 sm:px-8 sm:pb-10">
      <div className="flex flex-col gap-1 border-b border-[#dfe6f1] pb-4 sm:flex-row sm:items-center sm:justify-between"><h1 className="flex items-center gap-2 text-lg font-semibold text-[#172033] sm:text-xl"><Newspaper className="h-5 w-5 text-[#373dbb]" aria-hidden="true" />Sarmad Insights</h1><p className="text-sm font-medium text-[#5e6e87] sm:text-right">Ideas for learning and teaching</p></div>
      <InsightsBrowser posts={posts} initialTopic={params.topic} />
    </div>
  </main>;
}
