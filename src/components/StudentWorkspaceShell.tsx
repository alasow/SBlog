"use client";

import Link from "next/link";
import { useLayoutEffect, useState } from "react";
import { BookOpen, BookOpenCheck, ClipboardList, Compass, Menu, X } from "lucide-react";
import SarmadLogo from "@/components/SarmadLogo";
import TeacherSidebarControl from "@/components/TeacherSidebarControl";
import StudentWorkspaceChrome from "@/components/StudentWorkspaceChrome";

const storageKey = "sarmad:student-sidebar-collapsed";
const changedEvent = "sarmad:student-sidebar-state-change";
export const studentWorkspaceNavigation = [
  { label: "Overview", href: "/dashboard/student", icon: Compass },
  { label: "My courses", href: "/my-courses", icon: BookOpen },
  { label: "Coursework", href: "/dashboard/student/assignments", icon: ClipboardList },
  { label: "Lessons", href: "/lessons", icon: BookOpenCheck },
];

export function useStudentSidebarCollapsed() {
  const [collapsed, setCollapsed] = useState(false);
  useLayoutEffect(() => {
    const read = () => {
      try {
        return window.localStorage.getItem(storageKey) === "true";
      } catch {
        return false;
      }
    };
    const syncStorage = () => setCollapsed(read());
    const syncLocal = (event: Event) => {
      const value = (event as CustomEvent<boolean>).detail;
      if (typeof value === "boolean") setCollapsed(value);
      else syncStorage();
    };
    syncStorage();
    window.addEventListener("storage", syncStorage);
    window.addEventListener(changedEvent, syncLocal);
    return () => {
      window.removeEventListener("storage", syncStorage);
      window.removeEventListener(changedEvent, syncLocal);
    };
  }, []);
  function persist(value: boolean) {
    setCollapsed(value);
    try {
      window.localStorage.setItem(storageKey, String(value));
    } catch {
      // The in-memory sidebar state still works when storage is unavailable.
    }
    window.dispatchEvent(new CustomEvent(changedEvent, { detail: value }));
  }
  function toggle() {
    persist(!collapsed);
  }
  return { collapsed, toggle, setCollapsed: persist };
}

export function StudentSidebarToggle({ collapsed, onClick }: { collapsed: boolean; onClick: () => void }) {
  return <TeacherSidebarControl collapsed={collapsed} onClick={onClick} anchored label="student" />;
}

export default function StudentWorkspaceShell({ displayName, active, detail, children }: { displayName: string; active: string; detail?: string; children: React.ReactNode }) {
  const { collapsed, toggle } = useStudentSidebarCollapsed();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const initials = displayName.split(/[\s@]/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("");
  return <main className="min-h-screen bg-[#f5faf8] text-[#0f172a]">
    <StudentWorkspaceChrome displayName={displayName} current={active} detail={detail} leadingAction={<button type="button" onClick={() => setMobileMenuOpen((open) => !open)} aria-label={mobileMenuOpen ? "Close student navigation" : "Open student navigation"} aria-expanded={mobileMenuOpen} title="Student navigation" className="grid h-8 w-8 shrink-0 place-items-center rounded-md border border-[#c6dfd8] bg-white text-[#087f76] transition hover:bg-[#e9f4f0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#168b7c] focus-visible:ring-offset-2 lg:hidden">{mobileMenuOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}</button>} />
    <div className={`mx-auto grid min-h-[calc(100vh-64px)] max-w-[1600px] overflow-hidden bg-white lg:mx-5 lg:mb-5 ${collapsed ? "lg:grid-cols-[68px_minmax(0,1fr)]" : "lg:grid-cols-[255px_minmax(0,1fr)]"} lg:rounded-b-xl lg:border-x lg:border-b lg:border-[#dce9e5]`}>
      <aside className={`relative hidden border-r-2 border-[#c5ddd6] bg-[#eef7f4] lg:flex lg:flex-col ${collapsed ? "items-center" : ""}`}>
        <div className={`relative flex min-h-[70px] w-full items-center ${collapsed ? "justify-center" : "justify-between px-5"}`}>
          {!collapsed && <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#648078]">Student workspace</span>}
          <TeacherSidebarControl collapsed={collapsed} onClick={toggle} anchored label="student" />
        </div>
        <nav aria-label="Student sidebar navigation" className={`grid w-full gap-1 ${collapsed ? "px-2" : "px-3"}`}>
          {studentWorkspaceNavigation.map(({ label, href, icon: Icon }) => <Link key={label} href={href} title={collapsed ? label : undefined} aria-label={collapsed ? label : undefined} aria-current={active === label ? "page" : undefined} className={`flex min-h-11 items-center rounded-md text-sm transition-colors ${collapsed ? "justify-center px-1" : "gap-3 px-3"} ${active === label ? "bg-[#dcefe9] font-semibold text-[#087f76]" : "text-[#4c6861] hover:bg-[#e4f2ee] hover:text-[#087f76]"}`}><Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />{!collapsed && label}</Link>)}
        </nav>
        <div className={`mt-auto w-full border-t border-[#d4e5df] py-4 ${collapsed ? "px-2" : "px-5"}`}>
          <div className={`flex items-center ${collapsed ? "justify-center" : "gap-3"}`}><span title={collapsed ? displayName : undefined} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#dcefe9] text-sm font-semibold text-[#087f76]">{initials}</span>{!collapsed && <span className="min-w-0"><span className="block truncate text-sm font-semibold text-[#162d29]">{displayName}</span><span className="block text-xs text-[#648078]">Student</span></span>}</div>
        </div>
      </aside>
      <section className="min-w-0 bg-white">{children}</section>
    </div>
    {mobileMenuOpen && <div className="fixed inset-0 z-[70] bg-[#102c28]/35 lg:hidden" onClick={() => setMobileMenuOpen(false)}>
      <aside aria-label="Student navigation" className="flex h-full w-[min(300px,85vw)] flex-col border-r border-[#c5ddd6] bg-[#eef7f4] shadow-xl" onClick={(event) => event.stopPropagation()}>
        <div className="flex min-h-16 items-center justify-between border-b border-[#d4e5df] px-4"><SarmadLogo variant="light" /><button type="button" onClick={() => setMobileMenuOpen(false)} aria-label="Close student navigation" className="grid h-9 w-9 place-items-center rounded-md text-[#4c6861] hover:bg-[#e4f2ee]"><X className="h-4 w-4" aria-hidden="true" /></button></div>
        <nav className="grid gap-1 px-3 py-4">{studentWorkspaceNavigation.map(({ label, href, icon: Icon }) => <Link key={label} href={href} aria-current={active === label ? "page" : undefined} onClick={() => setMobileMenuOpen(false)} className={`flex min-h-11 items-center gap-3 rounded-md px-3 text-sm ${active === label ? "bg-[#dcefe9] font-semibold text-[#087f76]" : "text-[#4c6861] hover:bg-[#e4f2ee]"}`}><Icon className="h-[18px] w-[18px]" aria-hidden="true" />{label}</Link>)}</nav>
      </aside>
    </div>}
  </main>;
}
