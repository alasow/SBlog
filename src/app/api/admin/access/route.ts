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

export async function GET() {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [users, roles, permissions] = await Promise.all([
    pool.query(`
      SELECT u.id, u.email, u.fullname, u.mobile, u.email_verified, u.created_at, r.name AS role
      FROM users u
      LEFT JOIN roles r ON r.id = u.role_id
      ORDER BY u.created_at DESC
    `),
    pool.query("SELECT id, name, created_at FROM roles ORDER BY id ASC"),
    pool.query("SELECT id, code, type, is_paid, created_at FROM permissions ORDER BY id ASC"),
  ]);

  return NextResponse.json({
    users: users.rows,
    roles: roles.rows,
    permissions: permissions.rows,
  });
}

export async function POST(request: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const payload = await request.json();

  if (payload.kind === "role") {
    const name = String(payload.name ?? "").trim().toLowerCase();
    if (name.length < 2) return NextResponse.json({ error: "Role name is required." }, { status: 400 });
    await pool.query("INSERT INTO roles (name) VALUES ($1)", [name]);
    return NextResponse.json({ ok: true });
  }

  if (payload.kind === "permission") {
    const code = String(payload.code ?? "").trim();
    const type = String(payload.type ?? "page").trim();
    const isPaid = Boolean(payload.is_paid);
    if (code.length < 3) return NextResponse.json({ error: "Permission code is required." }, { status: 400 });
    await pool.query("INSERT INTO permissions (code, type, is_paid) VALUES ($1, $2, $3)", [code, type, isPaid]);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unsupported create request." }, { status: 400 });
}

export async function PATCH(request: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const payload = await request.json();

  if (payload.kind === "user") {
    const id = String(payload.id ?? "");
    const fullname = String(payload.fullname ?? "").trim();
    const mobile = String(payload.mobile ?? "").trim();
    if (!id) return NextResponse.json({ error: "User id is required." }, { status: 400 });
    await pool.query("UPDATE users SET fullname = $1, mobile = $2 WHERE id = $3", [fullname || null, mobile || null, id]);
    return NextResponse.json({ ok: true });
  }

  if (payload.kind === "role") {
    const id = Number(payload.id);
    const name = String(payload.name ?? "").trim().toLowerCase();
    if (!id || name.length < 2) return NextResponse.json({ error: "Role name is required." }, { status: 400 });
    await pool.query("UPDATE roles SET name = $1 WHERE id = $2", [name, id]);
    return NextResponse.json({ ok: true });
  }

  if (payload.kind === "permission") {
    const id = Number(payload.id);
    const code = String(payload.code ?? "").trim();
    const type = String(payload.type ?? "page").trim();
    const isPaid = Boolean(payload.is_paid);
    if (!id || code.length < 3) return NextResponse.json({ error: "Permission code is required." }, { status: 400 });
    await pool.query("UPDATE permissions SET code = $1, type = $2, is_paid = $3 WHERE id = $4", [code, type, isPaid, id]);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unsupported update request." }, { status: 400 });
}
