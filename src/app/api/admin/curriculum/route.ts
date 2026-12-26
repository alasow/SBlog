import fs from "fs/promises";
import path from "path";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";

type LessonRow = {
  id: string;
  slug: string;
  category_id: string;
  group: string;
  order: number;
  [key: string]: unknown;
};

const lessonsPath = path.join(process.cwd(), "src", "data", "lessons.json");

export async function PUT(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !["admin", "teacher"].includes(session.user.role ?? "")) {
    return NextResponse.json({ error: "Teacher or admin access required." }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      courseId?: string;
      lessons?: Array<{ id?: string; slug?: string; group?: string }>;
    };
    const courseId = body.courseId?.trim();
    const requested = body.lessons;
    if (!courseId || !Array.isArray(requested)) {
      return NextResponse.json({ error: "Course and ordered lessons are required." }, { status: 400 });
    }

    const rows = JSON.parse(await fs.readFile(lessonsPath, "utf8")) as LessonRow[];
    const courseRows = rows.filter((lesson) => lesson.category_id === courseId);
    if (!courseRows.length) {
      return NextResponse.json({ error: "This course has no published lessons to organize." }, { status: 404 });
    }
    if (requested.length !== courseRows.length) {
      return NextResponse.json({ error: "The curriculum changed while you were editing. Reload and try again." }, { status: 409 });
    }

    const knownLessons = new Map(courseRows.map((lesson) => [`${lesson.id}::${lesson.slug}`, lesson]));
    const seen = new Set<string>();
    const updates = new Map<string, { group: string; order: number }>();

    for (const [index, item] of requested.entries()) {
      const key = `${item.id ?? ""}::${item.slug ?? ""}`;
      const group = item.group?.trim();
      if (!knownLessons.has(key) || seen.has(key)) {
        return NextResponse.json({ error: "The curriculum contains an unknown or duplicate lesson." }, { status: 400 });
      }
      if (!group || group.length > 80) {
        return NextResponse.json({ error: "Section names must contain between 1 and 80 characters." }, { status: 400 });
      }
      seen.add(key);
      updates.set(key, { group, order: index + 1 });
    }

    const nextRows = rows.map((lesson) => {
      if (lesson.category_id !== courseId) return lesson;
      const update = updates.get(`${lesson.id}::${lesson.slug}`);
      return update ? { ...lesson, group: update.group, order: update.order } : lesson;
    });

    await fs.writeFile(lessonsPath, `${JSON.stringify(nextRows, null, 2)}\n`, "utf8");
    revalidatePath("/courses", "page");
    revalidatePath("/courses/[slug]", "page");
    revalidatePath("/lessons/[category]", "page");
    revalidatePath("/lessons/[category]/[lesson]", "page");

    return NextResponse.json({ ok: true, courseId, lessons: requested.length });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not save the course curriculum." }, { status: 500 });
  }
}
