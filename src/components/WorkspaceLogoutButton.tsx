"use client";

import { LogOut } from "lucide-react";
import { logoutBrowserSession } from "@/lib/browser-logout";

export default function WorkspaceLogoutButton({ compact = false }: { compact?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => logoutBrowserSession("/login")}
      className={compact
        ? "mt-1 inline-flex min-h-6 items-center gap-1.5 text-[11px] font-medium text-[#718096] transition hover:text-[#373dbb] focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb] focus-visible:ring-offset-2"
        : "inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md border border-[#c5cdea] bg-white px-3 text-xs font-semibold text-[#373dbb] transition hover:border-[#373dbb] hover:bg-[#f1f2ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb] focus-visible:ring-offset-2 sm:px-3.5 sm:text-sm"}
    >
      <LogOut className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} aria-hidden="true" />
      <span>Log out</span>
    </button>
  );
}
