import MarketingLayout from "@/components/MarketingLayout";
import { Check } from "lucide-react";

export default function PricingPage() {
  const plans = [
    {
      name: "Monthly",
      desc: "Best for gaining a new skill",
      oldPrice: "$24",
      price: "$19",
      duration: "/month",
      savings: "$5 savings",
      button: "Start 7-day free trial",
      highlighted: false,
      features: ["Unlimited lessons", "Basic community support", "Cancel anytime"],
    },
    {
      name: "1 year",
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
      desc: "Best for serious coders",
      oldPrice: "$499",
      price: "$149",
      duration: "/life",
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

  return (
    <MarketingLayout>
      <div className="text-center mb-12 px-4">
        <h1 className="text-4xl font-bold mb-2">Choose the best plan for you</h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          All of our plans unlock the full power with no hidden upgrades.
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-6 max-w-7xl mx-auto px-4">
        {plans.map((plan, i) => (
          <div
            key={i}
            className={`relative bg-white flex flex-col p-8 rounded-2xl shadow-md border 
              min-w-[320px] w-full sm:w-[360px] md:w-[300px] lg:w-[320px] xl:w-[360px]
              transition
              ${plan.highlighted ? "bg-green-50 border-2 border-green-400 shadow-lg md:scale-105" : ""}
              ${i === 1 ? "md:-mt-4" : ""}`}
          >
            {plan.badge && (
              <span className="absolute top-0 right-0 bg-yellow-400 text-sm font-medium px-3 py-1 rounded-bl-xl">
                {plan.badge}
              </span>
            )}

            {/* Header */}
            <h2 className="text-2xl font-semibold">{plan.name}</h2>
            <p className="text-gray-600 mb-4">{plan.desc}</p>

            <hr className="my-2 border-gray-200" />

            {/* Price */}
            <div className="mb-4">
              <p className="text-3xl font-bold">
                <span className="line-through text-gray-400 mr-2">
                  {plan.oldPrice}
                </span>
                {plan.price}{" "}
                <span className="text-lg font-normal">{plan.duration}</span>
              </p>
              <p className="text-sm text-green-600 font-medium">{plan.savings}</p>
            </div>

            {/* Features */}
            <ul className="flex-1 space-y-2 mb-6 text-base text-gray-700">
              {plan.features.map((feature, j) => (
                <li key={j} className="flex items-center gap-2">
                  <Check className="text-green-600 w-5 h-5" />
                  {feature}
                </li>
              ))}
            </ul>

            {/* Button */}
            <button
              className={`w-full py-3 rounded-xl text-lg transition ${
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
