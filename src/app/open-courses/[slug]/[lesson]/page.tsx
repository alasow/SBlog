import { notFound } from "next/navigation";
import PublicCourseReader from "@/components/PublicCourseReader";
import { LessonAccessProvider } from "@/components/LessonAccessContext";
import { getOpenCourses } from "@/lib/server/open-courses";
import { lessonMdxMap } from "@/lib/lessonMdxMap";

export const dynamic = "force-dynamic";

export default async function OpenLessonPage({ params }: { params: Promise<{ slug: string; lesson: string }> }) {
  const { slug, lesson } = await params;
  const course = (await getOpenCourses()).find((item) => item.slug === slug);
  if (!course || !course.lessons.some((item) => item.slug === lesson)) notFound();
  const Content = lessonMdxMap[`${course.categoryId}/${lesson}`];
  if (!Content) notFound();
  return <PublicCourseReader course={course} lessonSlug={lesson}>
    <LessonAccessProvider value><Content /></LessonAccessProvider>
  </PublicCourseReader>;
}
