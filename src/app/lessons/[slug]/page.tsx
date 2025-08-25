import { notFound } from "next/navigation";
import lessons from "@/data/lessons.json";
import { MDXComponentsMap } from "@/lessons";
import { LanguageProvider } from "@/context/LanguageContext";
import { LessonLanguageSwitcher } from "@/components/LessonLanguageSwitcher";

export default function LessonPage({ params }: { params: { slug: string } }) {
  const { slug } = params;

  const currentLesson = lessons.find(l => l.slug === slug);
  if (!currentLesson) return notFound();

  const LessonComponent = MDXComponentsMap[slug];
  if (!LessonComponent) return notFound();

  return (
    <LanguageProvider>
      <div className="relative">
        {/* Inline language toggle at top-left */}

  <div className="absolute top-2 right-2 z-10">
          <LessonLanguageSwitcher />
        </div>

        {/* MDX Lesson Content */}
        <div className="mt-8">
          <LessonComponent />
        </div>
      </div>
    </LanguageProvider>
  );
}
