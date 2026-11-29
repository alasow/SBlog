"use client";

import MarketingLayout from "@/components/MarketingLayout";
import { Check } from "lucide-react";
import { useRouter } from "next/navigation";

export default function PricingPage() {
  const router = useRouter();

  const plans = [
    {
      name: "Monthly",
      code: "premium_monthly",
      priceCents: 1900,
      desc: "Best for gaining a new skill",
      oldPrice: "$24",
      price: "$19",
      duration: "/month",
      savings: "$5 savings",
      button: "Start 7-day free trial",
      highlighted: false,
      features: [
        "Unlimited lessons",
        "Basic community support",
        "Cancel anytime",
      ],
    },
    {
      name: "1 Year",
      code: "premium_yearly",
      priceCents: 10800,
      desc: "Best for building a portfolio",
      oldPrice: "$288",
      price: "$108",
      duration: "/year",
      savings: "$180 savings",
      button: "Get Started",
      highlighted: true,
      badge: "Most chosen",
      features: [
        "Unlimited lessons",
        "1-on-1 mentorship sessions",
        "Portfolio review",
        "Access to beta features",
      ],
    },
    {
      name: "Lifetime",
      code: "premium_lifetime",
      priceCents: 14900,
      desc: "Best for serious coders",
      oldPrice: "$499",
      price: "$149",
      duration: "/lifetime",
      savings: "$350 savings",
      button: "Purchase now",
      highlighted: false,
      features: [
        "Unlimited lessons forever",
        "Lifetime community access",
        "Lifetime updates",
      ],
    },
  ];

  async function handlePayment(planCode: string) {
    try {
      const res = await fetch("/api/payments/evc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planCode,
          phone: "252615207039", // 🔁 simulated EVC number
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        alert("❌ Payment failed. Please try again.");
        return;
      }

      // ✅ Payment success
      router.push("/lessons");
    } catch (err) {
      console.error(err);
      alert("⚠️ Something went wrong");
    }
  }

  return (
    <MarketingLayout>
      {/* Header */}
      <div className="text-center mb-12 px-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          For You, Best Choices.
        </h1>
        <p className="text-gray-700 max-w-2xl mx-auto">
          All of our plans unlock the full power with no hidden upgrades.
        </p>
      </div>

      {/* Pricing Cards */}
      <div className="flex flex-wrap justify-center gap-6 max-w-7xl mx-auto px-4">
        {plans.map((plan, i) => (
          <div
            key={plan.code}
            className={`relative flex flex-col p-8 rounded-2xl border shadow-md
              bg-white min-w-[320px] w-full sm:w-[360px] md:w-[300px] lg:w-[320px] xl:w-[360px]
              transition
              ${
                plan.highlighted
                  ? "md:bg-green-50 border-2 border-green-400 shadow-lg md:scale-105"
                  : "border-gray-200"
              }
              ${i === 1 ? "md:-mt-4" : ""}`}
          >
            {/* Badge */}
            {plan.badge && (
              <span className="absolute top-0 right-0 bg-yellow-400 text-gray-900 text-sm font-medium px-3 py-1 rounded-bl-xl">
                {plan.badge}
              </span>
            )}

            {/* Plan Header */}
            <h2 className="text-2xl font-semibold text-gray-900">
              {plan.name}
            </h2>
            <p className="text-gray-700 mb-4">{plan.desc}</p>

            <hr className="my-2 border-gray-200" />

            {/* Price */}
            <div className="mb-4">
              <p className="text-3xl font-bold text-gray-900">
                <span className="line-through text-gray-400 mr-2">
                  {plan.oldPrice}
                </span>
                {plan.price}
                <span className="text-lg font-normal text-gray-700 ml-1">
                  {plan.duration}
                </span>
              </p>
              <p className="text-sm text-green-600 font-medium">
                {plan.savings}
              </p>
            </div>

            {/* Features */}
            <ul className="flex-1 space-y-2 mb-6 text-base text-gray-800">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-center gap-2">
                  <Check className="text-green-600 w-5 h-5" />
                  {feature}
                </li>
              ))}
            </ul>

            {/* CTA Button */}
            <button
              onClick={() => handlePayment(plan.code)}
              className={`w-full py-3 rounded-xl text-lg font-medium transition
                ${
                  plan.highlighted
                    ? "bg-pink-600 text-white hover:bg-pink-700"
                    : "bg-blue-600 text-white hover:bg-blue-700"
                }`}
            >
              {plan.button}
            </button>
          </div>
        ))}
      </div>
    </MarketingLayout>
  );
}
