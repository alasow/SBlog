import Link from "next/link";
import { Activity, BarChart3, ChevronRight, ClipboardList, FilePlus2, Layers3, LibraryBig, PlayCircle, Newspaper, Globe, MessageCircle } from "lucide-react";
import SarmadLogo from "@/components/SarmadLogo";
import WorkspaceAccountMenu from "@/components/WorkspaceAccountMenu";

const items = [
  { label: "Overview", href: "/dashboard/teacher", icon: Activity },
  { label: "Lesson builder", href: "/dashboard/teacher/lesson-builder", icon: FilePlus2 },
  { label: "Blog Studio", href: "/dashboard/teacher/blog", icon: Newspaper },
  { label: "Blog Sites", href: "/dashboard/teacher/blog-sites", icon: Globe },
  { label: "Comments & Feedback", href: "/dashboard/teacher/blog-feedback", icon: MessageCircle },
  { label: "My blog site", href: "/dashboard/teacher/blog-sites", icon: Globe },
  { label: "Curriculum", href: "/dashboard/teacher/curriculum", icon: Layers3 },
  { label: "Coursework", href: "/dashboard/teacher/assignments", icon: ClipboardList },
  { label: "Progress & results", href: "/dashboard/teacher/progress", icon: BarChart3 },
  { label: "Course catalog", href: "/courses", icon: LibraryBig },
  { label: "Learner preview", href: "/lessons", icon: PlayCircle },
];

export default function TeacherWorkspaceChrome({ displayName, current, detail }: { displayName: string; current: string; detail?: string }) {
  return <div className="sticky top-0 z-50 bg-white">
    <header className="flex min-h-[56px] items-center justify-between gap-3 border-b border-[#e1e7f0] bg-white px-4 sm:px-6">
      <SarmadLogo variant="light" />
      <div className="flex shrink-0 items-center gap-3 sm:gap-5"><span className="hidden text-sm text-[#53627a] sm:inline">Teacher workspace</span><WorkspaceAccountMenu displayName={displayName} role="Teacher" /></div>
    </header>
    <div className="border-y border-[#dbe3ef] bg-[#f5f7fc] px-4 py-2 shadow-[0_2px_5px_rgba(15,23,42,0.06)] sm:px-7">
      <nav aria-label="Workspace navigation" className="flex min-w-0 items-center gap-2 text-sm leading-6 text-[#65748b]"><Link href="/dashboard/teacher" className="shrink-0 hover:text-[#373dbb]">Teaching</Link><ChevronRight className="h-4 w-4 shrink-0 text-[#a8b2c2]" aria-hidden="true" /><span className="truncate font-medium text-[#172033]">{current}</span>{detail && <><ChevronRight className="h-4 w-4 shrink-0 text-[#a8b2c2]" aria-hidden="true" /><span className="truncate font-medium text-[#172033]">{detail}</span></>}</nav>
    </div>
    <nav aria-label="Teacher navigation" className="flex gap-1 overflow-x-auto border-b border-[#e7ebf2] bg-white px-3 py-2 lg:hidden">{items.map(({ label, href, icon: Icon }) => <Link key={label} href={href} aria-current={label === current ? "page" : undefined} className={`inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md px-2.5 text-xs font-medium ${label === current ? "bg-[#eef0ff] text-[#373dbb]" : "text-[#53627a] hover:bg-[#f6f7fb]"}`}><Icon className="h-4 w-4" aria-hidden="true" />{label}</Link>)}</nav>
  </div>;
}
