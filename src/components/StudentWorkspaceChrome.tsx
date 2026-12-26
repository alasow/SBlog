"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import SarmadLogo from "@/components/SarmadLogo";
import WorkspaceAccountMenu from "@/components/WorkspaceAccountMenu";

export default function StudentWorkspaceChrome({
  displayName,
  current,
  detail,
  actions,
  leadingAction,
  showAccount = true,
}: {
  displayName: string;
  current: string;
  detail?: string;
  actions?: React.ReactNode;
  leadingAction?: React.ReactNode;
  showAccount?: boolean;
}) {
  return (
    <div className="sticky top-0 z-50 shadow-[0_2px_8px_rgba(15,23,42,0.05)]">
      <header className="flex min-h-14 items-center justify-between gap-4 border-b border-[#dce4ef] bg-white px-4 sm:px-6">
        <SarmadLogo variant="light" />
        {showAccount && <div className="flex shrink-0 items-center gap-3 sm:gap-5"><span className="hidden text-sm text-[#53627a] sm:inline">Student workspace</span><WorkspaceAccountMenu displayName={displayName} role="Student" /></div>}
      </header>
      <div className="flex min-h-11 items-center justify-between gap-3 border-b border-[#dbe3ef] bg-[#f5f7fc] px-4 sm:px-7">
        <div className="flex min-w-0 items-center gap-3">
          {leadingAction}
          <nav aria-label="Student breadcrumb" className="flex min-w-0 items-center gap-2 text-sm text-[#65748b]">
            <Link href="/dashboard/student" className="shrink-0 hover:text-[#373dbb]">My learning</Link>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#a8b2c2]" aria-hidden="true" />
            <span className="truncate font-medium text-[#172033]">{current}</span>
            {detail && <><ChevronRight className="h-4 w-4 shrink-0 text-[#a8b2c2]" aria-hidden="true" /><span className="truncate font-medium text-[#172033]">{detail}</span></>}
          </nav>
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}
