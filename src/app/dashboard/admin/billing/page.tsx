import { redirect } from "next/navigation";
import { auth } from "@/lib/auth-helper";
import AdminBillingWorkspace from "@/components/AdminBillingWorkspace";
import AdminBlogShell from "@/components/AdminBlogShell";

export default async function AdminBillingPage() {
  const session = await auth();
  if (!session) redirect("/login");
  if (session.user.role !== "admin") redirect("/403");
  return <AdminBlogShell workspace="billing"><AdminBillingWorkspace /></AdminBlogShell>;
}
