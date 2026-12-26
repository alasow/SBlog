import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/auth";
import { getLessonDraftStore } from "@/lib/server/lessonDraftStore";

type CoursePayload = {
  id: string;
  name: string;
  slug: string;
  description: string;
  folder: string;
  courseCategory?: string;
  course_category?: string;
  subject?: string;
  logo?: string;
  subtitle?: string;
};

type ArticlePayload = {
  id: string;
  title: string;
  slug: string;
  category: string;
  authors: string[];
  content: string;
  order: number;
  group: string;
};

type CreateLessonPayload = {
  course: CoursePayload;
  article: ArticlePayload;
  filePath: string;
  mdx: string;
  overwrite?: boolean;
};

type LessonJsonEntry = {
  id: string;
  title: string;
  slug: string;
  category_id: string;
  content: string;
  order: number;
  group: string;
  article_category?: string;
  authors?: string[];
  status?: "draft" | "published";
};

type CategoryJsonEntry = {
  id: string;
  name: string;
  slug: string;
  description?: string;
  course_category?: string;
  subject?: string;
};

const lessonsRoot = path.join(process.cwd(), "src", "content", "lessons");
const lessonsJsonPath = path.join(process.cwd(), "src", "data", "lessons.json");
const categoriesJsonPath = path.join(process.cwd(), "src", "data", "categories.json");
const lessonMdxMapPath = path.join(process.cwd(), "src", "lib", "lessonMdxMap.ts");
const courseMetaPath = path.join(process.cwd(), "src", "data", "courseMeta.ts");

function cleanPathPart(value: string) {
  return value.trim().replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
}

function slugPathPart(value: string) {
  return cleanPathPart(value)
    .toLowerCase()
    .replace(/[^a-z0-9/]+/g, "-")
    .replace(/\/-+|-+\//g, "/")
    .replace(/^-+|-+$/g, "");
}

function normalizeLessonPath(filePath: string) {
  const normalized = cleanPathPart(filePath);
  const withExtension = normalized.endsWith(".mdx") ? normalized : `${normalized}.mdx`;
  const resolved = path.resolve(lessonsRoot, withExtension);
  const relative = path.relative(lessonsRoot, resolved);

  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error("Article path must stay inside src/content/lessons.");
  }

  return resolved;
}

function canonicalLessonPath(courseId: string, slug: string) {
  return normalizeLessonPath(`${slugPathPart(courseId)}/${slugPathPart(slug)}.mdx`);
}

function candidateLessonPaths(courseId: string, slug: string, title?: string, id?: string) {
  const parts = [title, slug, id]
    .filter((value): value is string => Boolean(value?.trim()))
    .map((value) => cleanPathPart(value).replace(/\s+/g, "-"));
  const normalized = Array.from(
    new Set([
      ...parts,
      ...parts.map((value) => value.toLowerCase()),
      ...parts.map((value) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")),
    ])
  ).filter(Boolean);

  return normalized.map((value) => `${courseId}/${value}.mdx`);
}

function validatePayload(payload: Partial<CreateLessonPayload>) {
  if (!payload.course) throw new Error("Course is required.");
  if (!payload.article) throw new Error("Article is required.");
  if (!payload.filePath?.trim()) throw new Error("Article MDX path is required.");
  if (!payload.mdx?.trim()) throw new Error("MDX content is required.");

  for (const field of ["id", "name", "slug", "description", "folder"] as const) {
    if (!payload.course[field]?.trim()) throw new Error(`Course field "${field}" is required.`);
  }

  for (const field of ["id", "title", "slug", "category", "content", "group"] as const) {
    if (!payload.article[field]?.trim()) throw new Error(`Article field "${field}" is required.`);
  }

  if (!payload.article.authors?.some((author) => author.trim())) {
    throw new Error("At least one article author is required.");
  }
}

function toImportName(courseId: string, slug: string) {
  const safe = `${courseId}_${slug}`
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return `Lesson_${safe || "Generated"}`;
}

async function upsertCategory(course: CoursePayload) {
  const raw = await fs.readFile(categoriesJsonPath, "utf8");
  const categories = JSON.parse(raw) as CategoryJsonEntry[];
  const entry: CategoryJsonEntry = {
    id: course.id,
    name: course.name,
    slug: course.slug,
    description: course.description,
    course_category: course.courseCategory ?? course.course_category,
    subject: course.subject,
  };
  const index = categories.findIndex((item) => item.id === course.id);
  if (index >= 0) categories[index] = entry;
  else categories.push(entry);
  await fs.writeFile(categoriesJsonPath, `${JSON.stringify(categories, null, 2)}\n`, "utf8");
}

async function upsertLesson(course: CoursePayload, article: ArticlePayload) {
  const raw = await fs.readFile(lessonsJsonPath, "utf8");
  const lessons = JSON.parse(raw) as LessonJsonEntry[];
  const entry: LessonJsonEntry = {
    id: article.id,
    title: article.title,
    slug: article.slug,
    category_id: course.id,
    content: article.content,
    order: article.order,
    group: article.group,
    article_category: article.category,
    authors: article.authors.filter(Boolean),
    status: "published",
  };
  const duplicateId = lessons.find((item) => item.id === entry.id && !(item.category_id === entry.category_id && item.slug === entry.slug));
  if (duplicateId) {
    throw new Error(`Article ID "${entry.id}" already exists. Create a unique article ID.`);
  }

  const index = lessons.findIndex(
    (item) => item.id === entry.id || (item.category_id === entry.category_id && item.slug === entry.slug)
  );
  if (index >= 0) lessons[index] = entry;
  else lessons.push(entry);

  lessons.sort((a, b) => {
    if (a.category_id !== b.category_id) return a.category_id.localeCompare(b.category_id);
    if (a.group !== b.group) return a.group.localeCompare(b.group);
    return Number(a.order) - Number(b.order);
  });

  await fs.writeFile(lessonsJsonPath, `${JSON.stringify(lessons, null, 2)}\n`, "utf8");
}

async function upsertLessonMdxMap(course: CoursePayload, article: ArticlePayload, targetPath: string) {
  const raw = await fs.readFile(lessonMdxMapPath, "utf8");
  const importName = toImportName(course.id, article.slug);
  const relativeToContent = path
    .relative(path.join(process.cwd(), "src", "content", "lessons"), targetPath)
    .replace(/\\/g, "/")
    .replace(/\.mdx$/, "");
  const importLine = `import ${importName} from "@/content/lessons/${relativeToContent}.mdx";`;
  const mapLine = `  "${course.id}/${article.slug}": ${importName},`;

  let next = raw.replace(new RegExp(`^import ${importName} from "[^"]+";\\r?\\n`, "m"), "");
  if (!next.includes(importLine)) {
    next = next.replace(/import type \{ ComponentType \} from "react";/, `${importLine}\nimport type { ComponentType } from "react";`);
  }

  const mapPattern = new RegExp(`\\s*"${course.id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\/${article.slug.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}":\\s*[^,]+,?`);
  if (mapPattern.test(next)) {
    next = next.replace(mapPattern, `\n${mapLine}`);
  } else {
    next = next.replace(/(\n\s*"[^"]+":\s*[^,\n]+)(\n};\s*)$/, "$1,$2");
    next = next.replace(/\n};\s*$/, `\n${mapLine}\n};\n`);
  }

  await fs.writeFile(lessonMdxMapPath, next, "utf8");
}

async function upsertCourseMeta(course: CoursePayload) {
  const raw = await fs.readFile(courseMetaPath, "utf8");
  if (raw.includes(`${course.id}: {`)) return;

  const logo = course.logo?.trim() || "/CourseSideBarlogos/python-introduction.svg";
  const subtitle = course.subtitle?.trim() || "Course Articles";
  const entry = `  ${JSON.stringify(course.id)}: {\n    title: ${JSON.stringify(course.name)},\n    subtitle: ${JSON.stringify(subtitle)},\n    logo: ${JSON.stringify(logo)},\n  },`;
  const next = raw.replace(/\n};\s*$/, `\n${entry}\n};\n`);
  await fs.writeFile(courseMetaPath, next, "utf8");
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session || (session.user.role !== "admin" && session.user.role !== "teacher")) {
    return NextResponse.json({ error: "Teacher or admin access required." }, { status: 403 });
  }

  try {
    const payload = (await request.json()) as Partial<CreateLessonPayload>;
    validatePayload(payload);

    const course = payload.course!;
    const article = {
      ...payload.article!,
      authors: payload.article!.authors.map((author) => author.trim()).filter(Boolean),
    };
    const targetPath = canonicalLessonPath(course.id, article.slug);
    const existing = await fs
      .access(targetPath)
      .then(() => true)
      .catch(() => false);

    if (existing && !payload.overwrite) {
      return NextResponse.json(
        { error: "Article MDX file already exists. Enable overwrite to replace it." },
        { status: 409 }
      );
    }

    await fs.mkdir(path.dirname(targetPath), { recursive: true });
    await fs.writeFile(targetPath, payload.mdx!, "utf8");
    await upsertCategory(course);
    await upsertLesson(course, article);
    await upsertLessonMdxMap(course, article, targetPath);
    await upsertCourseMeta(course);
    try {
      await getLessonDraftStore().removePublished(
        course.id,
        article.slug,
        session.user.email ?? "",
        session.user.role === "admin"
      );
    } catch {
      // Publishing remains successful if cleanup of a stale local draft fails.
    }

    return NextResponse.json({
      ok: true,
      status: "published",
      mdxPath: path.relative(process.cwd(), targetPath).replace(/\\/g, "/"),
      metadataPath: "src/data/lessons.json",
      categoriesPath: "src/data/categories.json",
      mdxMapPath: "src/lib/lessonMdxMap.ts",
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create article." },
      { status: 400 }
    );
  }
}

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session || (session.user.role !== "admin" && session.user.role !== "teacher")) {
    return NextResponse.json({ error: "Teacher or admin access required." }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const courseId = searchParams.get("courseId") ?? "";
  const slug = searchParams.get("slug") ?? "";
  const title = searchParams.get("title") ?? "";
  const id = searchParams.get("id") ?? "";

  if (!courseId.trim() || !slug.trim()) {
    return NextResponse.json({ error: "courseId and slug are required." }, { status: 400 });
  }

  for (const candidate of candidateLessonPaths(courseId, slug, title, id)) {
    const targetPath = normalizeLessonPath(candidate);
    const content = await fs
      .readFile(targetPath, "utf8")
      .catch(() => null);

    if (content !== null) {
      return NextResponse.json({
        ok: true,
        mdx: content,
        filePath: path.relative(lessonsRoot, targetPath).replace(/\\/g, "/"),
      });
    }
  }

  return NextResponse.json({ error: "MDX file was not found." }, { status: 404 });
}
