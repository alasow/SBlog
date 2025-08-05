import { notFound } from "next/navigation";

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
      cache: "no-store"
    });

    if (!res.ok) throw new Error('Failed to fetch');

    const lesson = await res.json() as LessonData;

    return (
      <div className="flex justify-center px-4 py-8">
        <article className="prose prose-lg dark:prose-invert max-w-3xl w-full">
          <h1 className="text-3xl font-bold mb-2">{lesson.title}</h1>

          {lesson.description && (
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
              {lesson.description}
            </p>
          )}

          {lesson.toc && lesson.toc.length > 0 && (
            <div className="mb-8 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <h2 className="text-xl font-semibold mb-2">Table of Contents</h2>
              <ul className="space-y-1">
                {lesson.toc.map((item) => (
                  <li key={item.id} style={{ marginLeft: `${(item.level - 2) * 1}rem` }}>
                    <a href={`#${item.id}`} className="hover:text-blue-600 dark:hover:text-blue-400">
                      {item.text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div
            className="lesson-content"
            dangerouslySetInnerHTML={{ __html: lesson.content }}
          />
        </article>
      </div>
    );
  } catch (err) {
    console.error("Lesson load failed:", err);
    return notFound();
  }
}
