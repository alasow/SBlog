"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import Button  from "@/components/ui/button";

export default function PricingPage() {
  const [selectedPlan, setSelectedPlan] = useState<null | string>(null);

  const handleSubscribe = (plan: string) => {
    setSelectedPlan(plan);
    alert(`Redirect to payment gateway for ${plan} plan`);
    // Integrate Stripe / Flutterwave / Paystack / Mobile Money API here
  };

  return (
    <div className="max-w-6xl mx-auto py-16 px-4 space-y-12">
      {/* Hero */}
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold">Learn. Practice. Succeed.</h1>
        <p className="text-gray-600">Choose a plan that fits your learning journey.</p>
      </div>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Free Plan */}
        <Card className="border border-gray-300 shadow-sm">
          <CardHeader>
            <CardTitle>Free</CardTitle>
            <CardDescription>Always Free</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <ul className="list-disc list-inside space-y-1 text-gray-700">
              <li>Access to beginner tutorials</li>
              <li>Limited code editor</li>
              <li>Ad-supported</li>
            </ul>
            <Button variant="outline" className="w-full" onClick={() => handleSubscribe("Free")}>
              Start Free
            </Button>
          </CardContent>
        </Card>

        {/* Premium Plan */}
        <Card className="border border-blue-500 shadow-lg">
          <CardHeader>
            <CardTitle>Premium</CardTitle>
            <CardDescription>Most Popular</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <ul className="list-disc list-inside space-y-1 text-gray-700">
              <li>Full tutorial access</li>
              <li>Unlimited code editor</li>
              <li>Code Explainer + Audio</li>
              <li>Ad-free experience</li>
              <li>Downloadable PDFs & notes</li>
              <li>Quizzes & certificates</li>
            </ul>
            <p className="font-bold mt-2">💲 $5/month (local) | $10/month (international)</p>
            <div className="flex flex-col space-y-2 mt-3">
              <Button onClick={() => handleSubscribe("Premium")}>Upgrade Now</Button>
              <p className="text-sm text-gray-500 text-center">
                Pay via Mobile Money (EVC Plus, M-Pesa, Telebirr) or Card/PayPal
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Institution Plan */}
        <Card className="border border-gray-400 shadow-md">
          <CardHeader>
            <CardTitle>Institution / Schools</CardTitle>
            <CardDescription>Custom Pricing</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <ul className="list-disc list-inside space-y-1 text-gray-700">
              <li>Teacher dashboards</li>
              <li>Student tracking</li>
              <li>Group discounts</li>
              <li>Dedicated support</li>
            </ul>
            <Button variant="outline" className="w-full" onClick={() => handleSubscribe("Institution")}>
              Contact Us
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* FAQ / Trust */}
      <div className="space-y-4 max-w-3xl mx-auto text-center">
        <h2 className="text-2xl font-bold">Frequently Asked Questions</h2>
        <p className="text-gray-600">
          Can I pay with mobile money? Yes! We support EVC Plus, M-Pesa, Telebirr, and more.
        </p>
        <p className="text-gray-600">
          Can I cancel anytime? Yes, subscriptions are flexible.
        </p>
        <p className="text-gray-600">
          Do I get a certificate? Yes, upon completion of premium courses.
        </p>
      </div>
    </div>
  );
}
