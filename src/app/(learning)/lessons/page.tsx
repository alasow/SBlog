import { redirect } from "next/navigation";
import LessonsHero from "@/components/lessons/LessonsHero";
import CategoriesPanel from "@/components/lessons/CategoriesPanel";
import CoursesPanel from "@/components/lessons/CoursesPanel";
import StudentLessonLibraryWorkspace from "@/components/StudentLessonLibraryWorkspace";
import { auth } from "@/lib/auth-helper";
import lessons from "@/data/lessons.json";
import { lessonMdxMap } from "@/lib/lessonMdxMap";

export default async function LessonsHomePage() {
  const session = await auth();
  if (session?.user.role === "student") {
    if (!session.user.profileComplete) redirect("/complete-profile");

    const availableLessons = lessons.filter((lesson) =>
      Boolean(lessonMdxMap[`${lesson.category_id}/${lesson.slug}`])
    );

    return (
      <StudentLessonLibraryWorkspace
        lessons={availableLessons}
        displayName={session.user.fullname?.trim() || session.user.email}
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
