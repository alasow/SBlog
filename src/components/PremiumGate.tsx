"use client";

import React from "react";
import Link from "next/link";
import { useLessonAccess } from "@/components/LessonAccessContext";

type Props = {
  previewCount?: number;
  children: React.ReactNode;
};

export default function PremiumGate({
  previewCount = 3,
  children,
}: Props) {
  const hasAccess = useLessonAccess();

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
          <Link
            href="/pricing"
            className="bg-blue-600 text-white px-6 py-2 rounded-md font-semibold shadow"
          >
            🔓 Unlock Premium Content
          </Link>
        </div>
      </div>

    </div>
  );
}
