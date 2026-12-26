import fs from "fs/promises";
import path from "path";
import { pool } from "@/lib/db";
import type { BlogDraft, BlogDraftStatus, BlogReviewEvent } from "@/lib/blog-draft-types";
import { ensureBlogSiteSchema } from "@/lib/server/blogSiteStore";

declare global {
  var blogDraftSchemaPromise: Promise<void> | undefined;
  var blogDraftSchemaVersion: number | undefined;
}

const BLOG_DRAFT_SCHEMA_VERSION = 4;
const legacyDraftsPath = path.join(process.cwd(), "src", "data", "blog-drafts.json");

type BlogDraftRow = {
  id: string;
  site_id: string | null;
  title: string;
  slug: string;
  category: string;
  summary: string;
  cover_image_url: string | null;
  content: string;
  status: BlogDraftStatus;
  review_note: string | null;
  author_name: string;
  owner_email: string;
  created_at: Date | string;
  updated_at: Date | string;
  submitted_at: Date | string | null;
  published_at: Date | string | null;
  scheduled_at: Date | string | null;
  unpublished_at: Date | string | null;
};

type ReviewRow = {
  id: number;
  article_id: string;
  action: BlogReviewEvent["action"];
  note: string | null;
  actor_label: string;
  created_at: Date | string;
};

type ReviewAction = "publish" | "request_changes" | "schedule" | "cancel_schedule" | "unpublish" | "edit";
type BlogEdit = Pick<BlogDraft, "title" | "slug" | "category" | "summary" | "content" | "coverImageUrl">;

function iso(value: Date | string | null) {
  return value == null ? undefined : new Date(value).toISOString();
}

function fromRow(row: BlogDraftRow, reviews: BlogReviewEvent[] = []): BlogDraft {
  return {
    id: row.id,
    siteId: row.site_id ?? undefined,
    title: row.title,
    slug: row.slug,
    category: row.category,
    summary: row.summary,
    coverImageUrl: row.cover_image_url ?? undefined,
    content: row.content,
    status: row.status,
    reviewNote: row.review_note ?? undefined,
    authorName: row.author_name,
    ownerEmail: row.owner_email,
    createdAt: iso(row.created_at)!,
    updatedAt: iso(row.updated_at)!,
    submittedAt: iso(row.submitted_at),
    publishedAt: iso(row.published_at),
    scheduledAt: iso(row.scheduled_at),
    unpublishedAt: iso(row.unpublished_at),
    reviews,
  };
}

function reviewFromRow(row: ReviewRow): BlogReviewEvent {
  return { id: row.id, action: row.action, note: row.note ?? undefined, actorLabel: row.actor_label, createdAt: iso(row.created_at)! };
}

async function importLegacyDrafts() {
  let legacy: Array<Partial<BlogDraft>>;
  try {
    legacy = JSON.parse(await fs.readFile(legacyDraftsPath, "utf8")) as Array<Partial<BlogDraft>>;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
    throw error;
  }

  for (const draft of legacy) {
    if (!draft.id || !draft.title || !draft.slug || !draft.content || !draft.ownerEmail) continue;
    const status: BlogDraftStatus = ["draft", "submitted", "changes_requested", "published"].includes(draft.status ?? "") ? draft.status! : "draft";
    await pool.query(
      `INSERT INTO blog_articles (id, title, slug, category, summary, cover_image_url, content, status, review_note, author_name, owner_email, created_at, updated_at, submitted_at, published_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, COALESCE($12::timestamptz, NOW()), COALESCE($13::timestamptz, NOW()), $14, $15)
       ON CONFLICT (id) DO NOTHING`,
      [draft.id, draft.title, draft.slug, draft.category || "General", draft.summary || "", draft.coverImageUrl ?? null, draft.content, status, draft.reviewNote ?? null, draft.authorName || "Sarmad Contributor", draft.ownerEmail, draft.createdAt ?? null, draft.updatedAt ?? null, draft.submittedAt ?? null, draft.publishedAt ?? null]
    );
  }
}

export function ensureBlogDraftSchema() {
  if (!global.blogDraftSchemaPromise || global.blogDraftSchemaVersion !== BLOG_DRAFT_SCHEMA_VERSION) {
    global.blogDraftSchemaPromise = (async () => {
      await ensureBlogSiteSchema();
      await pool.query(`
        CREATE TABLE IF NOT EXISTS blog_articles (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          slug TEXT NOT NULL UNIQUE,
          category TEXT NOT NULL DEFAULT 'General',
          summary TEXT NOT NULL DEFAULT '',
          cover_image_url TEXT,
          content TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'changes_requested', 'published')),
          review_note TEXT,
          author_name TEXT NOT NULL,
          owner_email TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          submitted_at TIMESTAMPTZ,
          published_at TIMESTAMPTZ,
          scheduled_at TIMESTAMPTZ,
          unpublished_at TIMESTAMPTZ
        );
        ALTER TABLE blog_articles ADD COLUMN IF NOT EXISTS cover_image_url TEXT;
        ALTER TABLE blog_articles ADD COLUMN IF NOT EXISTS scheduled_at TIMESTAMPTZ;
        ALTER TABLE blog_articles ADD COLUMN IF NOT EXISTS unpublished_at TIMESTAMPTZ;
        ALTER TABLE blog_articles ADD COLUMN IF NOT EXISTS site_id TEXT REFERENCES blog_sites(id);
        CREATE INDEX IF NOT EXISTS blog_articles_site_status_idx ON blog_articles(site_id, status);
        CREATE INDEX IF NOT EXISTS blog_articles_owner_updated_idx ON blog_articles(owner_email, updated_at DESC);
        CREATE INDEX IF NOT EXISTS blog_articles_status_updated_idx ON blog_articles(status, updated_at DESC);
        CREATE TABLE IF NOT EXISTS blog_article_reviews (
          id BIGSERIAL PRIMARY KEY,
          article_id TEXT NOT NULL REFERENCES blog_articles(id) ON DELETE CASCADE,
          action TEXT NOT NULL CHECK (action IN ('submitted', 'changes_requested', 'scheduled', 'schedule_cancelled', 'published', 'unpublished', 'edited')),
          note TEXT,
          actor_label TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS blog_article_reviews_history_idx ON blog_article_reviews(article_id, created_at DESC);
      `);
      await importLegacyDrafts();
    })().then(() => {
      global.blogDraftSchemaVersion = BLOG_DRAFT_SCHEMA_VERSION;
    }).catch((error) => {
      global.blogDraftSchemaPromise = undefined;
      global.blogDraftSchemaVersion = undefined;
      throw error;
    });
  }
  return global.blogDraftSchemaPromise;
}

async function publishDueDrafts() {
  const due = await pool.query<{ id: string; scheduled_at: Date | string }>(
    `UPDATE blog_articles SET status = 'published', published_at = scheduled_at, scheduled_at = NULL, updated_at = NOW()
     WHERE status = 'submitted' AND scheduled_at IS NOT NULL AND scheduled_at <= NOW()
     RETURNING id, published_at AS scheduled_at`
  );
  for (const row of due.rows) {
    await pool.query(`INSERT INTO blog_article_reviews (article_id, action, actor_label, created_at) VALUES ($1, 'published', 'Sarmad Scheduler', $2)`, [row.id, row.scheduled_at]);
  }
}

export async function listBlogDrafts() {
  await ensureBlogDraftSchema();
  await publishDueDrafts();
  const [articles, reviewRows] = await Promise.all([
    pool.query<BlogDraftRow>(`SELECT id, site_id, title, slug, category, summary, cover_image_url, content, status, review_note, author_name, owner_email, created_at, updated_at, submitted_at, published_at, scheduled_at, unpublished_at FROM blog_articles ORDER BY updated_at DESC`),
    pool.query<ReviewRow>(`SELECT id, article_id, action, note, actor_label, created_at FROM blog_article_reviews ORDER BY created_at DESC`),
  ]);
  const reviews = new Map<string, BlogReviewEvent[]>();
  for (const row of reviewRows.rows) reviews.set(row.article_id, [...(reviews.get(row.article_id) ?? []), reviewFromRow(row)]);
  return articles.rows.map((row) => fromRow(row, reviews.get(row.id) ?? []));
}

export async function saveBlogDraft(draft: BlogDraft, submittedBy?: string) {
  await ensureBlogDraftSchema();
  const result = await pool.query<BlogDraftRow>(
    `INSERT INTO blog_articles (id, title, slug, category, summary, cover_image_url, content, status, review_note, author_name, owner_email, created_at, updated_at, submitted_at, published_at, scheduled_at, unpublished_at, site_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, NULL, NULL, $16)
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, slug = EXCLUDED.slug, category = EXCLUDED.category, summary = EXCLUDED.summary, cover_image_url = EXCLUDED.cover_image_url, content = EXCLUDED.content, status = EXCLUDED.status, review_note = EXCLUDED.review_note, author_name = EXCLUDED.author_name, updated_at = EXCLUDED.updated_at, submitted_at = EXCLUDED.submitted_at, scheduled_at = NULL, unpublished_at = NULL, site_id = EXCLUDED.site_id
     RETURNING *`,
    [draft.id, draft.title, draft.slug, draft.category, draft.summary, draft.coverImageUrl ?? null, draft.content, draft.status, draft.reviewNote ?? null, draft.authorName, draft.ownerEmail, draft.createdAt, draft.updatedAt, draft.submittedAt ?? null, draft.publishedAt ?? null, draft.siteId ?? null]
  );
  if (submittedBy && draft.status === "submitted") {
    await pool.query(`INSERT INTO blog_article_reviews (article_id, action, actor_label) VALUES ($1, 'submitted', $2)`, [draft.id, submittedBy]);
  }
  return fromRow(result.rows[0]);
}

export async function reviewBlogDraft(id: string, action: ReviewAction, actorLabel: string, options: { note?: string; scheduledAt?: string; edit?: BlogEdit } = {}) {
  await ensureBlogDraftSchema();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const current = await client.query<{ status: BlogDraftStatus; scheduled_at: Date | string | null }>(`SELECT status, scheduled_at FROM blog_articles WHERE id = $1 FOR UPDATE`, [id]);
    const row = current.rows[0];
    if (!row) { await client.query("ROLLBACK"); return null; }
    const scheduled = row.scheduled_at != null;
    let result;
    let event: BlogReviewEvent["action"];

    if (action === "publish" && row.status === "submitted" && !scheduled) {
      event = "published";
      result = await client.query<BlogDraftRow>(`UPDATE blog_articles SET status = 'published', published_at = NOW(), review_note = NULL, updated_at = NOW() WHERE id = $1 RETURNING *`, [id]);
    } else if (action === "request_changes" && row.status === "submitted" && !scheduled) {
      event = "changes_requested";
      result = await client.query<BlogDraftRow>(`UPDATE blog_articles SET status = 'changes_requested', review_note = $2, updated_at = NOW() WHERE id = $1 RETURNING *`, [id, options.note?.trim() ?? null]);
    } else if (action === "schedule" && row.status === "submitted" && !scheduled && options.scheduledAt) {
      event = "scheduled";
      result = await client.query<BlogDraftRow>(`UPDATE blog_articles SET scheduled_at = $2, updated_at = NOW() WHERE id = $1 RETURNING *`, [id, options.scheduledAt]);
    } else if (action === "cancel_schedule" && row.status === "submitted" && scheduled) {
      event = "schedule_cancelled";
      result = await client.query<BlogDraftRow>(`UPDATE blog_articles SET scheduled_at = NULL, updated_at = NOW() WHERE id = $1 RETURNING *`, [id]);
    } else if (action === "unpublish" && row.status === "published") {
      event = "unpublished";
      result = await client.query<BlogDraftRow>(`UPDATE blog_articles SET status = 'draft', scheduled_at = NULL, unpublished_at = NOW(), review_note = $2, updated_at = NOW() WHERE id = $1 RETURNING *`, [id, options.note?.trim() ?? null]);
    } else if (action === "edit" && row.status === "published" && options.edit) {
      event = "edited";
      result = await client.query<BlogDraftRow>(`UPDATE blog_articles SET title = $2, slug = $3, category = $4, summary = $5, cover_image_url = $6, content = $7, updated_at = NOW() WHERE id = $1 RETURNING *`, [id, options.edit.title, options.edit.slug, options.edit.category, options.edit.summary, options.edit.coverImageUrl ?? null, options.edit.content]);
    } else {
      await client.query("ROLLBACK");
      return null;
    }

    await client.query(`INSERT INTO blog_article_reviews (article_id, action, note, actor_label) VALUES ($1, $2, $3, $4)`, [id, event!, options.note?.trim() || null, actorLabel]);
    const reviewRows = await client.query<ReviewRow>(`SELECT id, article_id, action, note, actor_label, created_at FROM blog_article_reviews WHERE article_id = $1 ORDER BY created_at DESC`, [id]);
    await client.query("COMMIT");
    return fromRow(result.rows[0], reviewRows.rows.map(reviewFromRow));
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
