import { pool } from "@/lib/db";

export type Permission = {
  code: string;
  type: string;
  is_paid: boolean;
  expires_at: Date | null;
};

export async function getPermissionsByUserId(userId: string) {
  const res = await pool.query<Permission>(
    `
    SELECT DISTINCT
      p.code,
      p.type,
      p.is_paid,
      up.expires_at
    FROM permissions p

    /* role permissions */
    LEFT JOIN role_permissions rp ON rp.permission_id = p.id
    LEFT JOIN users u ON u.role_id = rp.role_id

    /* user permissions */
    LEFT JOIN user_permissions up ON up.permission_id = p.id
    AND up.user_id = $1

    WHERE u.id = $1 OR up.user_id = $1
    `,
    [userId]
  );

  const now = new Date();

  return res.rows.filter(p =>
    !p.expires_at || p.expires_at > now
  );
}
