import type { Session } from "next-auth";

export function hasPermission(
  session: Session | null,
  code: string
) {
  if (!session?.user?.permissions) return false;
  return session.user.permissions.includes(code);
}
