import Link from "next/link";
import { Building2, GraduationCap, Layers3 } from "lucide-react";
import MarketingLayout from "@/components/MarketingLayout";
import { getPrices } from "@/lib/server/commerce";

export const dynamic = "force-dynamic";
const usd = (cents: number) => `$${(cents / 100).toFixed(2)}`;

export default async function PricingPage() {
  const prices = await getPrices().catch(() => null);
  const plans = [
    { title: "Individual course", icon: GraduationCap, price: "Per course", text: "Buy a course once and keep access to it.", href: "/courses", action: "Explore courses" },
    { title: "All-access monthly", icon: Layers3, price: prices ? `${usd(prices.monthly_cents)} / 30 days` : "Unavailable", text: "Access all paid courses for a renewable 30-day term.", href: "/checkout?kind=all_access", action: "Choose all-access" },
    { title: "Institution license", icon: Building2, price: prices ? `${usd(prices.institution_seat_monthly_cents)} / seat / 30 days` : "Unavailable", text: "Purchase seats for your institution and assign them to registered learners.", href: "/checkout?kind=institution", action: "Choose seats" },
  ];
  return <MarketingLayout fullWidthContent><div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
    <header className="mb-7"><p className="text-xs font-semibold uppercase tracking-wide text-[#373dbb]">Sarmad pricing</p><h1 className="mt-2 text-3xl font-semibold text-[#172033]">Choose your learning access</h1><p className="mt-2 text-sm text-[#65748b]">Flexible options for learners and institutions.</p></header>
    {!prices && <p className="mb-5 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">Billing is not configured yet. Please check back later.</p>}
    <div className="grid gap-4 md:grid-cols-3">{plans.map(({ title, icon: Icon, price, text, href, action }) => <section key={title} className="flex flex-col rounded-lg border border-[#dbe3ef] bg-white p-5 shadow-sm">
      <span className="grid h-10 w-10 place-items-center rounded-md bg-[#eef0ff] text-[#373dbb]"><Icon className="h-5 w-5" aria-hidden="true" /></span>
      <h2 className="mt-4 text-lg font-semibold text-[#172033]">{title}</h2><p className="mt-2 text-xl font-semibold text-[#373dbb]">{price}</p><p className="mt-2 flex-1 text-sm leading-6 text-[#65748b]">{text}</p>
      {(prices || href === "/courses") && <Link href={href} className="mt-5 inline-flex min-h-10 items-center justify-center rounded-md bg-[#373dbb] px-4 text-sm font-semibold text-white hover:bg-[#2e34a4]">{action}</Link>}
    </section>)}</div>
    <p className="mt-5 text-xs leading-5 text-[#65748b]">Local mobile-money plans are prepaid. Renew by making another payment before access expires.</p>
  </div></MarketingLayout>;
}
