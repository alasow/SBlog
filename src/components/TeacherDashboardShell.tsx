"use client";

import Link from "next/link";
import { useState } from "react";
import { Activity, Compass, FilePlus2, Layers3, LibraryBig, PlayCircle, ClipboardList, Newspaper, Globe, MessageCircle, ChevronDown } from "lucide-react";
import { usePathname } from "next/navigation";
import SarmadLogo from "@/components/SarmadLogo";
import WorkspaceLogoutButton from "@/components/WorkspaceLogoutButton";
import TeacherSidebarControl, { useTeacherSidebarCollapsed } from "@/components/TeacherSidebarControl";

const navigation = [
  { label: "Overview", href: "/dashboard/teacher", icon: Compass },
  { label: "Lesson builder", href: "/dashboard/teacher/lesson-builder", icon: FilePlus2 },
  { label: "Curriculum", href: "/dashboard/teacher/curriculum", icon: Layers3 },
  { label: "Coursework", href: "/dashboard/teacher/assignments", icon: ClipboardList },
  { label: "Progress & results", href: "/dashboard/teacher/progress", icon: Activity },
  { label: "Course catalog", href: "/courses", icon: LibraryBig },
  { label: "Learner preview", href: "/lessons", icon: PlayCircle },
];

export default function TeacherDashboardShell({ displayName, initials, children }: { displayName: string; initials: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const [blogsOpen, setBlogsOpen] = useState(pathname.startsWith("/dashboard/teacher/blog"));
  const { collapsed, toggle } = useTeacherSidebarCollapsed();
  return <div className={`mx-auto min-h-[calc(100vh-104px)] max-w-[1600px] overflow-clip bg-white lg:mx-5 lg:mb-5 lg:grid ${collapsed ? "lg:grid-cols-[68px_minmax(0,1fr)]" : "lg:grid-cols-[255px_minmax(0,1fr)]"} lg:rounded-xl lg:border lg:border-[#e1e7f0]`}>
    <aside className={`hidden border-r-2 border-[#bdcbe0] bg-[#f4f7fc] shadow-[2px_0_10px_rgba(15,23,42,0.05)] lg:flex lg:flex-col ${collapsed ? "items-center" : ""}`}>
      <div className={`relative flex w-full items-center ${collapsed ? "justify-end px-4 py-4" : "justify-between px-6 py-6"}`}>{!collapsed && <SarmadLogo variant="light" />}<TeacherSidebarControl collapsed={collapsed} onClick={toggle} /></div>
      {!collapsed && <p className="px-7 pb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8491a7]">Teacher workspace</p>}
      <nav aria-label="Teacher navigation" className={`grid w-full gap-1 ${collapsed ? "px-2" : "px-3"}`}>
        <div className="order-2">
          <button type="button" onClick={() => setBlogsOpen(!blogsOpen)} aria-expanded={blogsOpen} title={collapsed ? "Blogs" : undefined} className={`flex min-h-11 w-full items-center rounded-md text-sm ${collapsed ? "justify-center" : "gap-3 px-3"} ${pathname.startsWith("/dashboard/teacher/blog") ? "bg-[#eef0ff] font-semibold text-[#373dbb]" : "text-[#53627a] hover:bg-[#f6f7fb]"}`}><Newspaper className="h-[18px] w-[18px]" />{!collapsed && <>Blogs<ChevronDown className={`ml-auto h-4 w-4 ${blogsOpen ? "rotate-180" : ""}`} /></>}</button>
          {blogsOpen && <div className={`mt-1 grid gap-1 ${collapsed ? "" : "ml-5 border-l border-[#d2dceb] pl-2"}`}>
            {([{ label: "Blog Studio", href: "/dashboard/teacher/blog", icon: Newspaper }, { label: "Blog Sites", href: "/dashboard/teacher/blog-sites", icon: Globe }, { label: "Comments & Feedback", href: "/dashboard/teacher/blog-feedback", icon: MessageCircle }]).map(({ label, href, icon: Icon }) => <Link key={href} href={href} title={collapsed ? label : undefined} aria-label={collapsed ? label : undefined} aria-current={pathname === href ? "page" : undefined} className={`flex min-h-10 items-center rounded-md text-xs ${collapsed ? "justify-center" : "gap-2 px-2"} ${pathname === href ? "bg-[#eef0ff] font-semibold text-[#373dbb]" : "text-[#53627a] hover:bg-white"}`}><Icon className="h-4 w-4 shrink-0" />{!collapsed && label}</Link>)}
          </div>}
        </div>
        {navigation.map(({ label, href, icon: Icon }) => {
          const active = href === "/dashboard/teacher" ? pathname === href : pathname.startsWith(href);
          return <Link key={label} href={href} title={collapsed ? label : undefined} aria-label={collapsed ? label : undefined} aria-current={active ? "page" : undefined} className={`${label === "Overview" || label === "Lesson builder" ? "order-1" : "order-3"} flex min-h-11 items-center ${collapsed ? "justify-center px-1" : "gap-3 px-3"} rounded-md text-sm transition-colors ${active ? "bg-[#eef0ff] font-semibold text-[#373dbb]" : "text-[#53627a] hover:bg-[#f6f7fb] hover:text-[#373dbb]"}`}><Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />{!collapsed && label}</Link>;
        })}
      </nav>
      <div className={`mt-auto w-full border-t border-[#d2dceb] py-4 ${collapsed ? "px-2" : "px-5"}`}><div className={`flex items-center ${collapsed ? "justify-center" : "gap-3"}`}><span title={collapsed ? displayName : undefined} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#eef0ff] text-sm font-semibold text-[#373dbb]">{initials}</span>{!collapsed && <span className="min-w-0"><span className="block truncate text-sm font-semibold text-[#162033]">{displayName}</span><span className="block text-xs text-[#718096]">Teacher</span><WorkspaceLogoutButton compact /></span>}</div></div>
    </aside>
    <div className="min-w-0">
      {children}
    </div>
  </div>;
}
