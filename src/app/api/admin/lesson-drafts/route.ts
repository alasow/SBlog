import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { getLessonDraftStore, type LessonDraftRecord } from "@/lib/server/lessonDraftStore";

const lessonsPath = path.join(process.cwd(), "src", "data", "lessons.json");

async function currentSession() {
  const session = await getServerSession(authOptions);
  if (!session || !["admin", "teacher"].includes(session.user.role ?? "")) return null;
  return session;
}

function visibleToOwner(draft: LessonDraftRecord, session: NonNullable<Awaited<ReturnType<typeof currentSession>>>) {
  return session.user.role === "admin" || draft.ownerEmail === session.user.email;
}

function hideOwnerEmail(draft: LessonDraftRecord) {
  const safeDraft = { ...draft } as Partial<LessonDraftRecord>;
  delete safeDraft.ownerEmail;
  return safeDraft as Omit<LessonDraftRecord, "ownerEmail">;
}

export async function GET(request: Request) {
  const session = await currentSession();
  if (!session) return NextResponse.json({ error: "Teacher or admin access required." }, { status: 403 });

  try {
    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get("courseId");
    const slug = searchParams.get("slug");
    const store = getLessonDraftStore();
    const drafts = (await store.list()).filter((draft) =>
      visibleToOwner(draft, session) && (!courseId || draft.course.id === courseId) && (!slug || draft.article.slug === slug)
    );
    const published = JSON.parse(await fs.readFile(lessonsPath, "utf8")) as Array<{ id: string; slug: string; category_id: string }>;
    const result = drafts.map((draft) => ({
      ...hideOwnerEmail(draft),
      published: published.some((lesson) => lesson.category_id === draft.course.id && (lesson.id === draft.article.id || lesson.slug === draft.article.slug)),
    }));

    return NextResponse.json({ ok: true, drafts: result, draft: courseId && slug ? result[0] ?? null : undefined });
  } catch {
    return NextResponse.json({ error: "Could not load lesson drafts." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await currentSession();
  if (!session) return NextResponse.json({ error: "Teacher or admin access required." }, { status: 403 });

  try {
    const body = (await request.json()) as Partial<LessonDraftRecord> & { previousId?: string };
    const course = body.course;
    const article = body.article;
    if (!course?.id?.trim() || !course.name?.trim() || !article?.id?.trim() || !article.title?.trim() || !article.slug?.trim() || !body.mdx?.trim()) {
      return NextResponse.json({ error: "Course, article ID, title, slug, and lesson content are required to save a draft." }, { status: 400 });
    }

    const ownerEmail = session.user.email ?? "";
    const id = `${course.id}/${article.slug}`;
    const store = getLessonDraftStore();
    const drafts = await store.list();
    const published = JSON.parse(await fs.readFile(lessonsPath, "utf8")) as Array<{ id: string; slug: string; category_id: string }>;
    if (published.some((lesson) => lesson.id === article.id && !(lesson.category_id === course.id && lesson.slug === article.slug))) {
      return NextResponse.json({ error: `Article ID "${article.id}" is already used by another lesson.` }, { status: 409 });
    }
    const existing = drafts.find((draft) => draft.id === id || draft.id === body.previousId) ?? null;
    if (drafts.some((draft) => draft.id === id && draft.id !== existing?.id)) {
      return NextResponse.json({ error: "A draft already exists with this course and slug." }, { status: 409 });
    }
    if (existing && !visibleToOwner(existing, session)) {
      return NextResponse.json({ error: "This draft belongs to another teacher." }, { status: 403 });
    }

    const savedDraft: LessonDraftRecord = {
      id,
      course,
      article: {
        ...article,
        authors: (article.authors ?? []).map((author) => author.trim()).filter(Boolean),
        order: Number(article.order) || 1,
      },
      mdx: body.mdx,
      ownerEmail: existing?.ownerEmail ?? ownerEmail,
      updatedAt: new Date().toISOString(),
    };
    await store.save(savedDraft, body.previousId);

    const publicDraft = hideOwnerEmail(savedDraft);
    return NextResponse.json({
      ok: true,
      draft: {
        ...publicDraft,
        published: published.some((lesson) => lesson.category_id === course.id && (lesson.id === article.id || lesson.slug === article.slug)),
      },
    });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not save the lesson draft." }, { status: 500 });
  }
}
