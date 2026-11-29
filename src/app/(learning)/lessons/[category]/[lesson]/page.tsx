import lessons from "@/data/lessons.json";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { lessonMdxMap } from "@/lib/lessonMdxMap";

type Lesson = (typeof lessons)[number];

function sortLikeSidebar(categoryLessons: Lesson[]) {
  const groupOrder = new Map<string, number>();

  for (const lesson of [...categoryLessons].sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order;
    return a.title.localeCompare(b.title);
  })) {
    if (!groupOrder.has(lesson.group)) groupOrder.set(lesson.group, groupOrder.size);
  }

  return [...categoryLessons].sort((a, b) => {
    const groupCompare = (groupOrder.get(a.group) ?? 0) - (groupOrder.get(b.group) ?? 0);
    if (groupCompare !== 0) return groupCompare;
    if (a.order !== b.order) return a.order - b.order;
    return a.title.localeCompare(b.title);
  });
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ category: string; lesson: string }>;
}) {
  const { category, lesson } = await params;
  const orderedLessons = sortLikeSidebar(lessons.filter((item) => item.category_id === category));
  const index = orderedLessons.findIndex((item) => item.slug === lesson);
  if (index === -1) return notFound();

  const currentLesson = orderedLessons[index];
  const previous = orderedLessons[index - 1];
  const next = orderedLessons[index + 1];
  const MdxContent = lessonMdxMap[`${category}/${lesson}`];
  if (!MdxContent) return notFound();

  return (
    <div className="mx-auto w-full max-w-[860px]">
      <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.06em] text-[#373dbb]">{currentLesson.group} · Lesson {index + 1}</div>
      <article className="lesson-content mx-auto max-w-[760px]">
        <MdxContent />
      </article>

      <nav aria-label="Lesson navigation" className="mx-auto mt-9 flex max-w-[760px] items-center justify-between gap-4 border-t border-[#e1e7f0] pt-4">
        {previous ? (
          <Link href={`/lessons/${category}/${previous.slug}`} className="group inline-flex min-h-9 min-w-0 items-center gap-2 text-xs font-medium text-[#53627a] hover:text-[#373dbb]">
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">Previous lesson</span>
          </Link>
        ) : <span />}
        {next ? (
          <Link href={`/lessons/${category}/${next.slug}`} className="group inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md bg-[#373dbb] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#2e34a4]">
            <span>Next lesson</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        ) : <span />}
      </nav>
    </div>
  );
}
