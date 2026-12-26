"use client";

import { useLayoutEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const storageKey = "sarmad:teacher-sidebar-collapsed";
const changeEvent = "sarmad:teacher-sidebar-state-change";

export function useTeacherSidebarCollapsed() {
  const [collapsed, setCollapsed] = useState(false);
  useLayoutEffect(() => {
    const sync = () => setCollapsed(window.localStorage.getItem(storageKey) === "true");
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(changeEvent, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(changeEvent, sync);
    };
  }, []);
  function setCollapsedState(next: boolean) {
    window.localStorage.setItem(storageKey, String(next));
    window.dispatchEvent(new Event(changeEvent));
    setCollapsed(next);
  }
  function toggle() {
    setCollapsedState(!collapsed);
  }
  return { collapsed, toggle, setCollapsed: setCollapsedState };
}

export default function TeacherSidebarControl({ collapsed, onClick, floating = false, centered = false, anchored = false, sidebarWidth = 255, label = "teacher" }: { collapsed: boolean; onClick: () => void; floating?: boolean; centered?: boolean; anchored?: boolean; sidebarWidth?: number; label?: string }) {
  const left = floating
    ? collapsed ? 8 : centered ? "calc(max(0px, (100vw - 1600px) / 2) + 241px)" : sidebarWidth + 6
    : collapsed ? 74 : sidebarWidth + 6;
  return <button type="button" onClick={onClick} aria-label={`${collapsed ? "Expand" : "Collapse"} ${label} navigation`} aria-expanded={!collapsed} title={collapsed ? "Expand sidebar" : "Collapse sidebar"} style={anchored ? undefined : { left }} className={`z-[60] h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-white bg-[#4c46df] text-white shadow-md transition-colors hover:bg-[#373dbb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb] focus-visible:ring-offset-2 ${anchored ? "absolute -right-3 top-1/2 -translate-y-1/2 lg:inline-flex" : `fixed ${floating ? "top-24 lg:top-[132px] inline-flex" : "top-[132px] hidden lg:inline-flex"}`}`}>
    {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
  </button>;
}
