import { pool } from "@/lib/db";
import { ensureBlogDraftSchema } from "@/lib/server/blogDraftStore";

declare global { var blogFeedbackSchemaPromise: Promise<void> | undefined; }

export function ensureBlogFeedbackSchema() {
  if (!global.blogFeedbackSchemaPromise) {
    global.blogFeedbackSchemaPromise = (async () => {
      await ensureBlogDraftSchema();
      await pool.query(`CREATE TABLE IF NOT EXISTS blog_reader_comments (
        id TEXT PRIMARY KEY, article_id TEXT NOT NULL REFERENCES blog_articles(id) ON DELETE CASCADE,
        user_id UUID NOT NULL REFERENCES users(id), reader_name TEXT NOT NULL, message TEXT NOT NULL,
        hidden BOOLEAN NOT NULL DEFAULT false, reply TEXT, replied_at TIMESTAMPTZ, read_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
        CREATE INDEX IF NOT EXISTS blog_reader_comments_article_idx ON blog_reader_comments(article_id, created_at DESC);
        CREATE TABLE IF NOT EXISTS blog_reader_reactions (
        article_id TEXT NOT NULL REFERENCES blog_articles(id) ON DELETE CASCADE,
        user_id UUID NOT NULL REFERENCES users(id), reaction TEXT NOT NULL CHECK (reaction IN ('helpful','needs-work')),
        PRIMARY KEY(article_id, user_id));`);
    })().catch(error => { global.blogFeedbackSchemaPromise = undefined; throw error; });
  }
  return global.blogFeedbackSchemaPromise;
}

export async function publicFeedback(slug: string, userId?: string) {
  await ensureBlogFeedbackSchema();
  const article = (await pool.query<{ id: string }>("SELECT id FROM blog_articles WHERE slug = $1 AND status = 'published'", [slug])).rows[0];
  if (!article) return null;
  const [comments, counts, own] = await Promise.all([
    pool.query(`SELECT id, reader_name, message, reply, replied_at, created_at FROM blog_reader_comments WHERE article_id = $1 AND NOT hidden ORDER BY created_at DESC LIMIT 200`, [article.id]),
    pool.query(`SELECT reaction, count(*)::int AS count FROM blog_reader_reactions WHERE article_id = $1 GROUP BY reaction`, [article.id]),
    userId ? pool.query(`SELECT reaction FROM blog_reader_reactions WHERE article_id = $1 AND user_id = $2`, [article.id, userId]) : Promise.resolve({ rows: [] }),
  ]);
  return { comments: comments.rows, counts: Object.fromEntries(counts.rows.map(row => [row.reaction, row.count])), reaction: own.rows[0]?.reaction ?? null };
}

export async function addFeedback(slug: string, userId: string, name: string, message?: string, reaction?: string) {
  await ensureBlogFeedbackSchema();
  const article = (await pool.query<{ id: string }>("SELECT id FROM blog_articles WHERE slug = $1 AND status = 'published'", [slug])).rows[0];
  if (!article) return false;
  if (message) await pool.query(`INSERT INTO blog_reader_comments(id, article_id, user_id, reader_name, message) VALUES ($1,$2,$3,$4,$5)`, [crypto.randomUUID(), article.id, userId, name, message]);
  if (reaction) await pool.query(`INSERT INTO blog_reader_reactions(article_id,user_id,reaction) VALUES ($1,$2,$3) ON CONFLICT(article_id,user_id) DO UPDATE SET reaction = EXCLUDED.reaction`, [article.id, userId, reaction]);
  return true;
}

export async function inboxFeedback(admin: boolean, email: string) {
  await ensureBlogFeedbackSchema();
  const [comments, reactions] = await Promise.all([
    pool.query(`SELECT c.*, a.title, a.slug FROM blog_reader_comments c JOIN blog_articles a ON a.id = c.article_id
      WHERE ($1 OR lower(a.owner_email) = lower($2)) ORDER BY c.created_at DESC LIMIT 500`, [admin, email]),
    pool.query(`SELECT a.id, a.title, a.slug, r.reaction, count(*)::int AS count FROM blog_reader_reactions r
      JOIN blog_articles a ON a.id = r.article_id WHERE ($1 OR lower(a.owner_email) = lower($2))
      GROUP BY a.id, a.title, a.slug, r.reaction`, [admin, email]),
  ]);
  return { comments: comments.rows, reactions: reactions.rows };
}

export async function updateFeedback(id: string, admin: boolean, email: string, action: string, reply?: string) {
  await ensureBlogFeedbackSchema();
  const result = await pool.query(`UPDATE blog_reader_comments c SET
    read_at = CASE WHEN lower(a.owner_email) = lower($3) AND $4 IN ('read','reply') THEN COALESCE(c.read_at, NOW()) ELSE c.read_at END,
    reply = CASE WHEN $4 = 'reply' THEN $5 ELSE c.reply END,
    replied_at = CASE WHEN $4 = 'reply' THEN NOW() ELSE c.replied_at END,
    hidden = CASE WHEN $4 = 'hide' THEN true WHEN $4 = 'restore' THEN false ELSE c.hidden END
    FROM blog_articles a WHERE c.article_id = a.id AND c.id = $1
    AND ($2 OR lower(a.owner_email) = lower($3)) AND ($4 NOT IN ('hide','restore') OR $2)
    AND ($4 <> 'reply' OR lower(a.owner_email) = lower($3)) RETURNING c.id`, [id, admin, email, action, reply ?? null]);
  return Boolean(result.rowCount);
}
