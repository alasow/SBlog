import { notFound } from "next/navigation";
import LessonContentClient from "@/components/LessonContentClient";

interface LessonData {
  slug: string;
  title: string;
  description: string;
  content: string;
  toc?: Array<{ level: number; id: string; text: string }>;
}

export default async function LessonPage({ params }: { params: { slug: string } }) {
  try {
    const { slug } = await Promise.resolve(params);
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/lessons/${slug}`, {
      cache: "no-store",
    });

    if (!res.ok) throw new Error("Failed to fetch");

    const lesson = (await res.json()) as LessonData;

    return <LessonContentClient lesson={lesson} />;
  } catch (err) {
    console.error("Lesson load failed:", err);
    return notFound();
  }
}
