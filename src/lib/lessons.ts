import fs from "fs";
import path from "path";
import matter from "gray-matter";

const lessonsDirectory = path.join(process.cwd(), "src/app/content/lessons");
type LessonMeta = {
  title: string;
  description: string;
  category: string;
  slug: string;
};
export function getAllLessons() {
  const files = fs.readdirSync(lessonsDirectory);
  return files.map((filename) => {
    const filePath = path.join(lessonsDirectory, filename);
    const fileContent = fs.readFileSync(filePath, "utf-8");
    const { data } = matter(fileContent);

    return {
      slug: data.slug || filename.replace(/\.mdx$/, ""),
      title: data.title || "Untitled Lesson", // ✅ Add this line
    };
  });
}

export function getLessonMetadata(slug: string): LessonMeta | null {
  const filePath = path.join(lessonsDirectory, `${slug}.mdx`);
  if (!fs.existsSync(filePath)) return null;
  const fileContent = fs.readFileSync(filePath, "utf-8");
  const { data } = matter(fileContent);
  return {
    title: data.title,
    description: data.description,
    category: data.category,
    slug,
  };
}
