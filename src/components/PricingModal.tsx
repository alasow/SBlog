"use client";

import { useState } from "react";
import { X, ChevronDown, Check } from "lucide-react";
import { toast } from "react-hot-toast";

type Plan = {
  id: number;
  name: string;
  price: string;
  description: string;
  highlight?: boolean;
  features: string[];
};

const PLANS: Plan[] = [
  {
    id: 1,
    name: "Monthly",
    price: "$19 / month",
    description: "Flexible access, billed monthly",
    features: [
      "Unlimited premium lessons",
      "Access paid quizzes",
      "Cancel anytime",
    ],
  },
  {
    id: 2,
    name: "Yearly",
    price: "$108 / year",
    description: "Best value for learners",
    highlight: true,
    features: [
      "Everything in Monthly",
      "Save 55% yearly",
      "Priority feature access",
    ],
  },
  {
    id: 3,
    name: "Lifetime",
    price: "$149 one-time",
    description: "Pay once, learn forever",
    features: [
      "Unlimited lifetime access",
      "All future updates",
      "Exclusive content",
    ],
  },
];

const PAYMENT_METHODS = [
  { id: "evc", label: "EVC Plus" },
  { id: "edahab", label: "E-Dahab" },
  { id: "wallet", label: "Sarmad Wallet" },
];

export default function PricingModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<string | null>(null);
  const [showPayments, setShowPayments] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  async function handlePayment() {
    if (!selectedPlan || !selectedPayment) return;

    setLoading(true);
    await new Promise(res => setTimeout(res, 1200));
    setLoading(false);

    toast.success("🎉 Premium access unlocked!");
    onClose();
    window.location.reload();
  }

  return (
    <div className="fixed inset-0 z-[140] flex items-start justify-center overflow-y-auto bg-black/40 px-4 pb-6 pt-28">
      <div className="relative w-full max-w-2xl rounded-2xl bg-white shadow-xl">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="text-xl font-semibold text-gray-900">
            Upgrade to Premium
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-black">
            <X />
          </button>
        </div>

        {/* Content */}
        <div className="max-h-[calc(100vh-9rem)] space-y-6 overflow-y-auto p-6">

          {/* Plans */}
          <div className="grid gap-4 md:grid-cols-3">
            {PLANS.map(plan => (
              <button
                key={plan.id}
                onClick={() => {
                  setSelectedPlan(plan);
                  setShowPayments(false);
                  setSelectedPayment(null);
                }}
                className={`relative border rounded-xl p-5 text-left transition
                  ${
                    selectedPlan?.id === plan.id
                      ? "border-blue-600 bg-blue-50"
                      : "hover:bg-gray-50"
                  }
                  ${plan.highlight ? "md:scale-105 border-green-400" : ""}
                `}
              >
                {plan.highlight && (
                  <span className="absolute top-2 right-2 text-xs bg-green-500 text-white px-2 py-1 rounded">
                    Best Value
                  </span>
                )}

                <h3 className="text-lg font-semibold text-gray-900">
                  {plan.name}
                </h3>

                <p className="text-sm text-gray-600 mb-2">
                  {plan.description}
                </p>

                <p className="text-xl font-bold text-gray-900 mb-3">
                  {plan.price}
                </p>

                <ul className="space-y-2 text-sm text-gray-700">
                  {plan.features.map((f, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-green-600" />
                      {f}
                    </li>
                  ))}
                </ul>
              </button>
            ))}
          </div>

          {/* Payment Accordion */}
          {selectedPlan && (
            <div className="border rounded-xl overflow-hidden">
              <button
                onClick={() => setShowPayments(v => !v)}
                className="w-full flex items-center justify-between px-4 py-3 font-medium bg-gray-50"
              >
                Choose payment method
                <ChevronDown
                  className={`w-4 h-4 transition ${
                    showPayments ? "rotate-180" : ""
                  }`}
                />
              </button>

              {showPayments && (
                <div className="px-4 py-3 space-y-2 bg-white">
                  {PAYMENT_METHODS.map(method => (
                    <button
                      key={method.id}
                      onClick={() => setSelectedPayment(method.id)}
                      className={`w-full border rounded-md px-4 py-2 text-left transition
                        ${
                          selectedPayment === method.id
                            ? "border-green-600 bg-green-50"
                            : "hover:bg-gray-50"
                        }`}
                    >
                      {method.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Confirm Button */}
          <button
            disabled={!selectedPlan || !selectedPayment || loading}
            onClick={handlePayment}
            className={`w-full py-3 rounded-xl font-semibold transition
              ${
                selectedPlan && selectedPayment
                  ? "bg-blue-600 text-white hover:bg-blue-700"
                  : "bg-gray-300 text-gray-600 cursor-not-allowed"
              }`}
          >
            {loading ? "Processing payment..." : "Confirm Payment"}
          </button>

          <p className="text-xs text-center text-gray-500">
            Payments are simulated for now. No real charge will be made.
          </p>
        </div>
      </div>
    </div>
  );
}
