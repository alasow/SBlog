// src/app/lessons/[slug]/page.tsx
import { notFound } from "next/navigation";

interface LessonData {
  title: string;
  content: string;
}

export default async function LessonPage({ 
  params 
}: { 
  params: { slug: string } 
}) {
  try {
    const { slug } = await Promise.resolve(params);
    
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/api/lessons/${slug}`,
      { 
        cache: "no-store",
        next: { tags: [`lesson-${slug}`] } // Optional: for revalidation
      }
    );

    if (!res.ok) throw new Error('Failed to fetch');
    
    const lesson = await res.json() as LessonData;

    return (
      <div className="prose max-w-none px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">{lesson.title}</h1>
        <div 
          className="lesson-content" 
          dangerouslySetInnerHTML={{ __html: lesson.content }} 
        />
      </div>
    );
  } catch (err) {
    console.error("Lesson load failed:", err);
    return notFound();
  }
}