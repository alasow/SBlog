import { redirect } from "next/navigation";
import LessonsHero from "@/components/lessons/LessonsHero";
import CategoriesPanel from "@/components/lessons/CategoriesPanel";
import CoursesPanel from "@/components/lessons/CoursesPanel";
import StudentLessonLibraryWorkspace from "@/components/StudentLessonLibraryWorkspace";
import { auth } from "@/lib/auth-helper";
import lessons from "@/data/lessons.json";
import { lessonMdxMap } from "@/lib/lessonMdxMap";

export default async function LessonsHomePage({ searchParams }: { searchParams?: Promise<{ course?: string | string[] }> }) {
  const session = await auth();
  const query = await searchParams;
  const initialCourseId = Array.isArray(query?.course) ? query.course[0] ?? "" : query?.course ?? "";
  const availableLessons = lessons.filter((lesson) =>
    Boolean(lessonMdxMap[`${lesson.category_id}/${lesson.slug}`])
  );

  if (session?.user.role === "student") {
    if (!session.user.profileComplete) redirect("/complete-profile");

    return (
      <StudentLessonLibraryWorkspace
        lessons={availableLessons}
        displayName={session.user.fullname?.trim() || session.user.email}
        initialCourseId={initialCourseId}
      />
    );
  }

  if (session?.user.role === "teacher") {
    return (
      <StudentLessonLibraryWorkspace
        lessons={availableLessons}
        displayName={session.user.fullname?.trim() || session.user.email}
        previewMode
        initialCourseId={initialCourseId}
      />
    );
  }

  return (
    <div className="space-y-10">
      <LessonsHero />
      <CategoriesPanel />
      <CoursesPanel />
    </div>
  );
}
