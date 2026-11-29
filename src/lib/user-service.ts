import { pool } from "@/lib/db";
import { Role } from "@/types/roles";

export async function getOrCreateOAuthUser(params: {
  email: string;
  name?: string | null;
}) {
  const { email, name } = params;

  // 1️⃣ Check if user exists
  const existing = await pool.query<{
    id: string;
    role: Role;
    fullname: string | null;
    mobile: string | null;
  }>(
    `
    SELECT u.id, u.fullname, u.mobile, r.name AS role
    FROM users u
    JOIN roles r ON r.id = u.role_id
    WHERE u.email = $1
    `,
    [email]
  );

  if (existing.rows.length > 0) {
    return existing.rows[0];
  }

  // 2️⃣ Get default role = student
  const roleRes = await pool.query<{ id: number }>(
    `SELECT id FROM roles WHERE name = 'student'`
  );

  const roleId = roleRes.rows[0].id;

  // 3️⃣ Create new user
  const created = await pool.query<{
    id: string;
    role: Role;
    fullname: string | null;
    mobile: string | null;
  }>(
    `
    INSERT INTO users (email, role_id, email_verified, fullname)
    VALUES ($1, $2, true, $3)
    RETURNING id, fullname, mobile, 'student' AS role
    `,
    [email, roleId, name?.trim() || null]
  );

  return created.rows[0];
}
