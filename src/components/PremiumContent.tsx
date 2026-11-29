"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";

export default function PremiumContent({
  code,
  children,
}: {
  code: string;
  children: React.ReactNode;
}) {
  const { data: session } = useSession();

  const hasAccess =
    session?.user.permissions?.includes(code);

  if (hasAccess) {
    return <>{children}</>;
  }

  return (
    <div className="relative mt-6">
      {/* Blurred content */}
      <div className="blur-sm pointer-events-none select-none">
        {children}
      </div>

      {/* Overlay */}
      <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
        <div className="text-center space-y-3">
          <p className="font-semibold">
            🔒 Premium Section
          </p>
          <Link
            href="/pricing"
            className="bg-green-600 text-white px-4 py-2 rounded"
          >
            Unlock Full Lesson
          </Link>
        </div>
      </div>
    </div>
  );
}
