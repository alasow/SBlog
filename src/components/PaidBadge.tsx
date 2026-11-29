"use client";

import { useSession } from "next-auth/react";
import { useEffect } from "react";

export function PaidBadge() {
  const { data: session } = useSession();

  useEffect(() => {
    console.log("🧪 Session in PaidBadge:", session);
  }, [session]);

  if (!session?.user.permissions?.includes("lesson.view.paid")) {
    return null;
  }

  return (
    <span className="ml-2 text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
      Premium
    </span>
  );
}
