import { pool } from "@/lib/db";
import type { BlogSite } from "@/lib/blog-site-policy";

declare global {
  var blogSiteSchemaPromise: Promise<void> | undefined;
}

type Row = {
  id: string; slug: string; title: string; description: string; owner_id: string;
  owner_name: string; status: BlogSite["status"]; review_note: string | null;
  reviewed_at: Date | null; created_at: Date; updated_at: Date;
};

export function ensureBlogSiteSchema() {
  if (!global.blogSiteSchemaPromise) {
    global.blogSiteSchemaPromise = pool.query(`
      CREATE TABLE IF NOT EXISTS blog_sites (
        id TEXT PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        owner_id UUID NOT NULL UNIQUE REFERENCES users(id),
        status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'changes_requested')),
        review_note TEXT,
        reviewed_by UUID REFERENCES users(id),
        reviewed_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS blog_site_reviews (
        id BIGSERIAL PRIMARY KEY,
        site_id TEXT NOT NULL REFERENCES blog_sites(id) ON DELETE CASCADE,
        reviewer_id UUID NOT NULL REFERENCES users(id),
        decision TEXT NOT NULL CHECK (decision IN ('approved', 'changes_requested')),
        note TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `).then(() => undefined).catch((error) => {
      global.blogSiteSchemaPromise = undefined;
      throw error;
    });
  }
  return global.blogSiteSchemaPromise;
}

function fromRow(row: Row): BlogSite {
  return { id: row.id, slug: row.slug, title: row.title, description: row.description,
    ownerId: row.owner_id, ownerName: row.owner_name, status: row.status,
    reviewNote: row.review_note ?? undefined, reviewedAt: row.reviewed_at?.toISOString(),
    createdAt: row.created_at.toISOString(), updatedAt: row.updated_at.toISOString() };
}

const select = `SELECT s.*, COALESCE(NULLIF(u.fullname, ''), 'Sarmad Contributor') AS owner_name
  FROM blog_sites s JOIN users u ON u.id = s.owner_id`;

export async function listBlogSites(ownerId?: string) {
  await ensureBlogSiteSchema();
  const result = await pool.query<Row>(`${select} ${ownerId ? "WHERE s.owner_id = $1" : ""} ORDER BY s.updated_at DESC`, ownerId ? [ownerId] : []);
  return result.rows.map(fromRow);
}

export async function getApprovedBlogSite(slug: string) {
  await ensureBlogSiteSchema();
  const result = await pool.query<Row>(`${select} WHERE s.slug = $1 AND s.status = 'approved'`, [slug]);
  return result.rows[0] ? fromRow(result.rows[0]) : null;
}

export async function requestBlogSite(ownerId: string, slug: string, title: string, description: string) {
  await ensureBlogSiteSchema();
  const result = await pool.query(`
    INSERT INTO blog_sites (id, owner_id, slug, title, description) VALUES ($1, $2, $3, $4, $5)
    ON CONFLICT (owner_id) DO UPDATE SET slug = EXCLUDED.slug, title = EXCLUDED.title,
      description = EXCLUDED.description, status = 'pending', review_note = NULL,
      reviewed_by = NULL, reviewed_at = NULL, updated_at = NOW()
    WHERE blog_sites.status = 'changes_requested'
    RETURNING id
  `, [crypto.randomUUID(), ownerId, slug, title, description]);
  return result.rows[0] ? (await listBlogSites(ownerId))[0] : null;
}

export async function reviewBlogSite(id: string, reviewerId: string, decision: "approved" | "changes_requested", note: string) {
  await ensureBlogSiteSchema();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query(`UPDATE blog_sites SET status = $2, review_note = $3,
      reviewed_by = $4, reviewed_at = NOW(), updated_at = NOW()
      WHERE id = $1 AND status = 'pending' RETURNING id`, [id, decision, note || null, reviewerId]);
    if (result.rows.length) await client.query(`INSERT INTO blog_site_reviews (site_id, reviewer_id, decision, note) VALUES ($1, $2, $3, $4)`, [id, reviewerId, decision, note || null]);
    await client.query("COMMIT");
    return result.rows.length > 0;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally { client.release(); }
}
