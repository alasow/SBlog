import fs from "fs/promises";
import path from "path";

export type LessonDraftRecord = {
  id: string;
  course: {
    id: string;
    name: string;
    slug: string;
    description: string;
    folder: string;
    courseCategory?: string;
    subject?: string;
    logo?: string;
    subtitle?: string;
  };
  article: {
    id: string;
    title: string;
    slug: string;
    category: string;
    authors: string[];
    content: string;
    order: number;
    group: string;
  };
  mdx: string;
  ownerEmail: string;
  updatedAt: string;
};

export interface LessonDraftStore {
  list(): Promise<LessonDraftRecord[]>;
  save(draft: LessonDraftRecord, previousId?: string): Promise<void>;
  removePublished(courseId: string, slug: string, ownerEmail: string, isAdmin: boolean): Promise<void>;
}

class JsonLessonDraftStore implements LessonDraftStore {
  private readonly filePath = path.join(process.cwd(), "src", "data", "lesson-drafts.json");

  async list() {
    try {
      return JSON.parse(await fs.readFile(this.filePath, "utf8")) as LessonDraftRecord[];
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
      throw error;
    }
  }

  async save(draft: LessonDraftRecord, previousId?: string) {
    const drafts = await this.list();
    const existingIndex = drafts.findIndex((item) => item.id === draft.id || item.id === previousId);
    if (existingIndex >= 0) drafts[existingIndex] = draft;
    else drafts.push(draft);
    await fs.writeFile(this.filePath, `${JSON.stringify(drafts, null, 2)}\n`, "utf8");
  }

  async removePublished(courseId: string, slug: string, ownerEmail: string, isAdmin: boolean) {
    const drafts = await this.list();
    const remaining = drafts.filter((draft) => {
      const sameArticle = draft.course.id === courseId && draft.article.slug === slug;
      const mayRemove = isAdmin || draft.ownerEmail === ownerEmail;
      return !(sameArticle && mayRemove);
    });
    if (remaining.length !== drafts.length) {
      await fs.writeFile(this.filePath, `${JSON.stringify(remaining, null, 2)}\n`, "utf8");
    }
  }
}

// Replace this adapter with a database or shared object-store implementation
// when drafts need to survive multi-instance deployments.
export function getLessonDraftStore(): LessonDraftStore {
  return new JsonLessonDraftStore();
}
