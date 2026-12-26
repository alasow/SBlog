import { NextResponse } from "next/server";
import { auth } from "@/lib/auth-helper";
import { pool } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (session?.user.role !== "admin") return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  const result = await pool.query(`SELECT u.id, u.fullname, u.email, r.name AS role FROM users u JOIN roles r ON r.id = u.role_id WHERE r.name IN ('student', 'blogger') AND u.email_verified = true ORDER BY u.fullname NULLS LAST, u.email`);
  return NextResponse.json({ users: result.rows });
}

export async function POST(request: Request) {
  const session = await auth();
  if (session?.user.role !== "admin") return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  const body = await request.json();
  if (typeof body.id !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.id)) return NextResponse.json({ error: "Select a valid account." }, { status: 400 });
  const result = await pool.query(`UPDATE users u SET role_id = target.id FROM roles current_role, roles target
    WHERE u.id = $1 AND u.role_id = current_role.id AND current_role.name = 'student'
      AND target.name = 'blogger' AND u.email_verified = true RETURNING u.id`, [body.id]);
  if (!result.rows.length) return NextResponse.json({ error: "Account is not eligible, or the blogger role has not been provisioned." }, { status: 409 });
  return NextResponse.json({ ok: true });
}
