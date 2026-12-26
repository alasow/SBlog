import { redirect } from "next/navigation";
import { auth } from "@/lib/auth-helper";
import BillingHistory from "@/components/BillingHistory";

export const dynamic = "force-dynamic";
export default async function BillingPage({ searchParams }: { searchParams: Promise<{ order?: string; review?: string }> }) {
  if (!(await auth())?.user?.id) redirect("/login?callbackUrl=%2Fbilling");
  const params = await searchParams;
  return <BillingHistory highlighted={params.order} review={params.review === "1"} />;
}
