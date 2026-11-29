import { redirect } from "next/navigation";
import { PermissionCode } from "@/types/permission-code";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";

export async function requirePermission(code: PermissionCode) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const permissions = session.user.permissions ?? [];

  if (
    session.user.role !== "admin"  && session.user.role !== "teacher" &&
    !permissions.includes(code)
  ) {
    redirect("/403");
  }

  return session;
}
