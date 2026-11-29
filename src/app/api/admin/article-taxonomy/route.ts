import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/auth";
import { pool } from "@/lib/db";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "admin") return null;
  return session;
}

async function requireContentViewer() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user.role !== "admin" && session.user.role !== "teacher")) return null;
  return session;
}

async function ensureArticleTaxonomySchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS articlecategory (
      id SERIAL PRIMARY KEY,
      category_name TEXT NOT NULL UNIQUE,
      icon TEXT NOT NULL DEFAULT 'Book',
      actiondate TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      userid UUID REFERENCES users(id) ON DELETE SET NULL
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS articleauthors (
      id SERIAL PRIMARY KEY,
      first_name TEXT NOT NULL,
      second_name TEXT,
      third_name TEXT,
      title TEXT,
      expertise JSONB NOT NULL DEFAULT '[]'::jsonb,
      social_links JSONB NOT NULL DEFAULT '[]'::jsonb,
      actiondate TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      userid UUID REFERENCES users(id) ON DELETE SET NULL
    )
  `);
}

function cleanText(value: unknown) {
  return String(value ?? "").trim();
}

export async function GET() {
  const session = await requireContentViewer();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await ensureArticleTaxonomySchema();

  const [categories, authors] = await Promise.all([
    pool.query(`
      SELECT id, category_name, icon, actiondate, userid
      FROM articlecategory
      ORDER BY category_name ASC
    `),
    pool.query(`
      SELECT id, first_name, second_name, third_name, title, expertise, social_links, actiondate, userid
      FROM articleauthors
      ORDER BY first_name ASC, second_name ASC
    `),
  ]);

  return NextResponse.json({ categories: categories.rows, authors: authors.rows });
}

export async function POST(request: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await ensureArticleTaxonomySchema();

  const payload = await request.json();
  const kind = cleanText(payload.kind);

  if (kind === "category") {
    const categoryName = cleanText(payload.categoryName ?? payload.category_name);
    const icon = cleanText(payload.icon) || "Book";
    if (categoryName.length < 2) {
      return NextResponse.json({ error: "Category name is required." }, { status: 400 });
    }

    const result = await pool.query(
      `
      INSERT INTO articlecategory (category_name, icon, userid)
      VALUES ($1, $2, $3)
      ON CONFLICT (category_name)
      DO UPDATE SET icon = EXCLUDED.icon
      RETURNING id, category_name, icon, actiondate, userid
      `,
      [categoryName, icon, session.user.id],
    );

    return NextResponse.json({ ok: true, category: result.rows[0] });
  }

  if (kind === "author") {
    const firstName = cleanText(payload.firstName ?? payload.first_name);
    const secondName = cleanText(payload.secondName ?? payload.second_name);
    const thirdName = cleanText(payload.thirdName ?? payload.third_name);
    const title = cleanText(payload.title);
    const expertise = Array.isArray(payload.expertise) ? payload.expertise.map(cleanText).filter(Boolean) : [];
    const socialLinks = Array.isArray(payload.socialLinks ?? payload.social_links)
      ? (payload.socialLinks ?? payload.social_links).map((item: { channel?: unknown; url?: unknown }) => ({
          channel: cleanText(item.channel),
          url: cleanText(item.url),
        })).filter((item: { channel: string; url: string }) => item.channel && item.url)
      : [];

    if (firstName.length < 2) {
      return NextResponse.json({ error: "First name is required." }, { status: 400 });
    }

    const result = await pool.query(
      `
      INSERT INTO articleauthors (first_name, second_name, third_name, title, expertise, social_links, userid)
      VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb, $7)
      RETURNING id, first_name, second_name, third_name, title, expertise, social_links, actiondate, userid
      `,
      [
        firstName,
        secondName || null,
        thirdName || null,
        title || null,
        JSON.stringify(expertise),
        JSON.stringify(socialLinks),
        session.user.id,
      ],
    );

    return NextResponse.json({ ok: true, author: result.rows[0] });
  }

  return NextResponse.json({ error: "Unsupported article taxonomy request." }, { status: 400 });
}
