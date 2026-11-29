import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/auth";
import { pool } from "@/lib/db";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "admin") {
    return null;
  }
  return session;
}

async function requireContentViewer() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user.role !== "admin" && session.user.role !== "teacher")) return null;
  return session;
}

async function ensureContentTaxonomySchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS contentdomain (
      id SERIAL PRIMARY KEY,
      domain_name TEXT NOT NULL UNIQUE,
      description TEXT,
      keywords TEXT,
      createdate TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      userid UUID REFERENCES users(id) ON DELETE SET NULL
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS contentfields (
      id SERIAL PRIMARY KEY,
      domain_id INTEGER NOT NULL REFERENCES contentdomain(id) ON DELETE CASCADE,
      field_name TEXT NOT NULL,
      description TEXT,
      createdate TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      userid UUID REFERENCES users(id) ON DELETE SET NULL,
      UNIQUE(domain_id, field_name)
    )
  `);
}

function cleanText(value: unknown) {
  return String(value ?? "").trim();
}

export async function GET() {
  const session = await requireContentViewer();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await ensureContentTaxonomySchema();

  const [domains, fields] = await Promise.all([
    pool.query(`
      SELECT id, domain_name, description, keywords, createdate, userid
      FROM contentdomain
      ORDER BY domain_name ASC
    `),
    pool.query(`
      SELECT id, domain_id, field_name, description, createdate, userid
      FROM contentfields
      ORDER BY field_name ASC
    `),
  ]);

  return NextResponse.json({
    domains: domains.rows,
    fields: fields.rows,
  });
}

export async function POST(request: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await ensureContentTaxonomySchema();

  const payload = await request.json();
  const kind = cleanText(payload.kind);

  if (kind === "domain") {
    const domainName = cleanText(payload.domainName ?? payload.domain_name);
    const description = cleanText(payload.description);
    const keywords = cleanText(payload.keywords);

    if (domainName.length < 2) {
      return NextResponse.json({ error: "Domain name is required." }, { status: 400 });
    }

    const result = await pool.query(
      `
      INSERT INTO contentdomain (domain_name, description, keywords, userid)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (domain_name)
      DO UPDATE SET description = EXCLUDED.description, keywords = EXCLUDED.keywords
      RETURNING id, domain_name, description, keywords, createdate, userid
      `,
      [domainName, description || null, keywords || null, session.user.id],
    );

    return NextResponse.json({ ok: true, domain: result.rows[0] });
  }

  if (kind === "field") {
    const domainId = Number(payload.domainId ?? payload.domain_id);
    const fieldName = cleanText(payload.fieldName ?? payload.field_name);
    const description = cleanText(payload.description);

    if (!Number.isInteger(domainId) || domainId <= 0) {
      return NextResponse.json({ error: "Domain is required." }, { status: 400 });
    }

    if (fieldName.length < 2) {
      return NextResponse.json({ error: "Field name is required." }, { status: 400 });
    }

    const result = await pool.query(
      `
      INSERT INTO contentfields (domain_id, field_name, description, userid)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (domain_id, field_name)
      DO UPDATE SET description = EXCLUDED.description
      RETURNING id, domain_id, field_name, description, createdate, userid
      `,
      [domainId, fieldName, description || null, session.user.id],
    );

    return NextResponse.json({ ok: true, field: result.rows[0] });
  }

  return NextResponse.json({ error: "Unsupported taxonomy request." }, { status: 400 });
}
