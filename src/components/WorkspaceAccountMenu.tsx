"use client";

import { useState } from "react";
import { ChevronDown, CreditCard, LogOut } from "lucide-react";
import Link from "next/link";
import { logoutBrowserSession } from "@/lib/browser-logout";

export default function WorkspaceAccountMenu({
  displayName,
  role,
}: {
  displayName: string;
  role: string;
}) {
  const [open, setOpen] = useState(false);
  const initials = displayName
    .split(/[\s@]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label="Open account menu"
        className="flex items-center gap-1.5 rounded-full p-1 transition hover:bg-[#f2f6fb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb]"
      >
        <span className="grid h-8 w-8 place-items-center rounded-full bg-[#e1e9fb] text-xs font-semibold text-[#373dbb]">{initials}</span>
        <ChevronDown className={`h-4 w-4 text-[#607b9f] transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {open && (
        <>
          <button type="button" className="fixed inset-0 z-[55] cursor-default" aria-label="Close account menu" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-[calc(100%+0.5rem)] z-[60] w-56 rounded-md border border-[#dbe4ef] bg-white p-2 shadow-lg">
            <div className="border-b border-[#e7edf4] px-3 py-2">
              <p className="truncate text-sm font-semibold text-[#172033]">{displayName}</p>
              <p className="mt-0.5 text-xs capitalize text-[#718096]">{role}</p>
            </div>
            <Link href="/billing" onClick={() => setOpen(false)} className="mt-1 flex min-h-10 items-center gap-2 rounded px-3 text-sm font-medium text-[#53627a] hover:bg-[#f5f7fb]"><CreditCard className="h-4 w-4" aria-hidden="true" />Billing and licenses</Link>
            <button
              type="button"
              onClick={() => logoutBrowserSession("/login")}
              className="mt-1 flex min-h-10 w-full items-center gap-2 rounded px-3 text-left text-sm font-medium text-[#53627a] transition hover:bg-[#f5f7fb] hover:text-rose-700"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />Log out
            </button>
          </div>
        </>
      )}
    </div>
  );
}
