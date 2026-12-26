import { redirect } from "next/navigation";
import { auth } from "@/lib/auth-helper";
import { availableProviders, getPrices } from "@/lib/server/commerce";
import CommerceCheckout from "@/components/CommerceCheckout";

export const dynamic = "force-dynamic";
export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  const kind = (await searchParams).kind;
  const selected = kind === "all_access" || kind === "institution" ? kind : "course";
  if (!(await auth())?.user?.id) redirect(`/login?callbackUrl=${encodeURIComponent(`/checkout?kind=${selected}`)}`);
  const prices = await getPrices().catch(() => null);
  return <CommerceCheckout kind={selected} prices={prices} providers={availableProviders()} />;
}
