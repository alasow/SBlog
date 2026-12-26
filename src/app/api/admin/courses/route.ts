import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/auth";
import { pool } from "@/lib/db";

type CoursePayload = {
  id: string;
  name: string;
  slug: string;
  description: string;
  folder: string;
  courseCategory?: string;
  course_category?: string;
  subject?: string;
  domainId?: string;
  fieldId?: string;
  logo?: string;
  subtitle?: string;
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
const categoriesJsonPath = path.join(process.cwd(), "src", "data", "categories.json");
const courseMetaPath = path.join(process.cwd(), "src", "data", "courseMeta.ts");

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function validateCourse(payload: Partial<CoursePayload>): CoursePayload {
  const name = payload.name?.trim() || "New Course";
  const id = slugify(payload.id || name);
  const slug = slugify(payload.slug || name);
  const folder = slugify(payload.folder || id);

  if (!id) throw new Error("Course ID is required.");
  if (!slug) throw new Error("Course slug is required.");
  if (!folder) throw new Error("Course folder is required.");

  return {
    id,
    name,
    slug,
    folder,
    description: payload.description?.trim() || "Course description.",
    courseCategory: payload.courseCategory?.trim() || payload.course_category?.trim() || "General",
    subject: payload.subject?.trim() || name,
    logo: payload.logo?.trim() || "/CourseSideBarlogos/python-introduction.svg",
    subtitle: payload.subtitle?.trim() || "Course Articles",
  };
}

function resolveCourseFolder(folder: string) {
  const resolved = path.resolve(lessonsRoot, folder);
  const relative = path.relative(lessonsRoot, resolved);

  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error("Course folder must stay inside src/content/lessons.");
  }

  return resolved;
}

async function upsertCategory(course: CoursePayload) {
  const raw = await fs.readFile(categoriesJsonPath, "utf8");
  const categories = JSON.parse(raw) as CategoryJsonEntry[];
  const entry: CategoryJsonEntry = {
    id: course.id,
    name: course.name,
    slug: course.slug,
    description: course.description,
    course_category: course.courseCategory,
    subject: course.subject,
  };
  const index = categories.findIndex((item) => item.id === course.id);
  if (index >= 0) categories[index] = entry;
  else categories.push(entry);

  await fs.writeFile(categoriesJsonPath, `${JSON.stringify(categories, null, 2)}\n`, "utf8");
  return entry;
}

async function upsertCourseMeta(course: CoursePayload) {
  const raw = await fs.readFile(courseMetaPath, "utf8");
  const entry = `  ${JSON.stringify(course.id)}: {\n    title: ${JSON.stringify(course.name)},\n    subtitle: ${JSON.stringify(course.subtitle)},\n    logo: ${JSON.stringify(course.logo)},\n  },`;
  const escapedId = course.id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const existingPattern = new RegExp(`\\s{2}"?${escapedId}"?: \\{[\\s\\S]*?\\n\\s{2}\\},`);

  const next = existingPattern.test(raw)
    ? raw.replace(existingPattern, entry)
    : raw.replace(/\n};\s*$/, `\n${entry}\n};\n`);

  await fs.writeFile(courseMetaPath, next, "utf8");
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const course = validateCourse((await request.json()) as Partial<CoursePayload>);

    await fs.mkdir(resolveCourseFolder(course.folder), { recursive: true });
    const category = await upsertCategory(course);
    await upsertCourseMeta(course);
    // Keep the commercial catalog in sync without overwriting an existing price.
    await pool.query(`WITH existing_course AS (
        SELECT id FROM courses WHERE slug = $1 OR regexp_replace(lower(title), '[^a-z0-9]', '', 'g') = regexp_replace(lower($2), '[^a-z0-9]', '', 'g')
        ORDER BY (slug = $1) DESC LIMIT 1
      ), updated AS (UPDATE courses SET title = $2, description = $3 WHERE id IN (SELECT id FROM existing_course) RETURNING id)
      INSERT INTO courses (slug, title, description, price, is_paid)
      SELECT $1, $2, $3, 0, true WHERE NOT EXISTS (SELECT 1 FROM updated)
      ON CONFLICT (slug) DO NOTHING`, [course.slug, course.name, course.description]);

    return NextResponse.json({
      ok: true,
      course: category,
      folder: `src/content/lessons/${course.folder}`,
      categoriesPath: "src/data/categories.json",
      courseMetaPath: "src/data/courseMeta.ts",
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create course." },
      { status: 400 },
    );
  }
}
