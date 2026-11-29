"use client";

import { useSession } from "next-auth/react";
import React, { useState } from "react";
import PricingModal from "@/components/PricingModal";

type Props = {
  previewCount?: number;
  children: React.ReactNode;
};

export default function PremiumGate({
  previewCount = 3,
  children,
}: Props) {
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);

  const hasAccess = session?.user.permissions?.includes(
    "lesson.view.paid"
  );

  const items = React.Children.toArray(children);

  if (hasAccess) return <>{children}</>;

  return (
    <div className="mt-6 space-y-4">
      {/* Preview */}
      <div className="space-y-4">
        {items.slice(0, previewCount)}
      </div>

      {/* Locked */}
      <div className="relative">
        <div className="blur-sm opacity-70 select-none pointer-events-none">
          {items.slice(previewCount)}
        </div>

        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/50 to-white" />

        <div className="absolute inset-x-0 bottom-6 flex justify-center">
          <button
            onClick={() => setOpen(true)}
            className="bg-blue-600 text-white px-6 py-2 rounded-md font-semibold shadow"
          >
            🔓 Unlock Premium Content
          </button>
        </div>
      </div>

      <PricingModal open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
