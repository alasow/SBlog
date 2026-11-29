"use client";

import { useSession } from "next-auth/react";

export default function PaidContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session } = useSession();

  const hasAccess =
    session?.user.permissions?.includes("lesson.view.paid");

  if (!hasAccess) {
    return (
      <div className="my-6 rounded-lg border border-dashed border-yellow-400 bg-yellow-50 p-4 text-sm text-yellow-800">
        🔒 <strong>Premium content</strong>
        <br />
        Upgrade to unlock this section.
      </div>
    );
  }

  return <>{children}</>;
}
