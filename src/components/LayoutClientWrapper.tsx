"use client";

import { useState, useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { logoutBrowserSession } from "@/lib/browser-logout";
import CartIcon from "@/components/CartIcon";
import SarmadLogo from "@/components/SarmadLogo";
import SomaliFlagBadge from "@/components/SomaliFlagBadge";
import Sidebar from "./Sidebar";
import StudentLessonWorkspaceShell from "@/components/StudentLessonWorkspaceShell";

import {
  Menu,
  X,
  Search,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

export default function LayoutClientWrapper({
  children,
  initialRole,
}: {
  children: React.ReactNode;
  initialRole?: string;
}) {
  const { data: session, status } = useSession();
  const signedIn = status === "authenticated";
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const segments = pathname.split("/").filter(Boolean);

  const isLessonsRoute = segments[0] === "lessons";
  const isLessonsHome = pathname === "/lessons";
  const lessonViewerRole = session?.user?.role ?? initialRole;
  const isStudentLessonsWorkspace = isLessonsRoute && (lessonViewerRole === "student" || lessonViewerRole === "teacher");
  const isStudentLessonReader = isStudentLessonsWorkspace && !isLessonsHome;
  const teacherModalPreview = isStudentLessonReader && searchParams.get("teacherPreview") === "modal";

  const currentCategory = isLessonsRoute ? segments[1] ?? null : null;
  const currentLesson = isLessonsRoute ? segments[2] ?? null : null;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [topicsOpen, setTopicsOpen] = useState(false);

  /* Close menus on route change */
  useEffect(() => {
    setMobileMenuOpen(false);
    setTopicsOpen(false);
  }, [pathname]);

  /* Auto-close Topics sidebar on lg+ resize */
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setTopicsOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className={`${isStudentLessonReader ? "h-[100dvh] overflow-hidden" : "min-h-screen overflow-x-clip"} bg-[#f5f5f5]`}>
      {!isStudentLessonsWorkspace && (
        <>

      {/* ───────── Utility Top Bar ───────── */}
      <nav className="fixed left-0 right-0 top-0 z-[90] flex h-10 items-center bg-black text-sm text-white shadow-sm">
        <div className="max-w-[1800px] mx-auto px-3 flex w-full items-center">
          <span className="font-medium">Sarmad Learning Platform</span>
          <span className="ml-4 opacity-80 hidden sm:block">
            Knowledge for Everyone
          </span>
          <div className="ml-auto opacity-70">Learn • Practice • Grow</div>
        </div>
      </nav>

      {/* ───────── Header (flat) ───────── */}
      <header className="fixed left-0 right-0 top-10 z-[90] border-b border-gray-200 bg-white shadow-sm">
        <div className="max-w-[1800px] mx-auto px-4 h-14 flex items-center gap-3">

          <div className="hidden lg:block">
            <SarmadLogo href={isLessonsRoute ? "/lessons" : "/"} />
          </div>

          {/* Topics toggle */}
          <button
            onClick={() => setTopicsOpen(v => !v)}
            className="lg:hidden flex items-center gap-1 font-bold text-blue-600"
          >
            Topics
            {topicsOpen ? <ChevronUp /> : <ChevronDown />}
          </button>

          {/* Desktop search */}
          <div className="hidden lg:flex relative w-full max-w-[600px] ml-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              placeholder="Search tutorials..."
              className="w-full text-sm pl-9 pr-3 py-2 rounded-full bg-gray-100"
            />
          </div>

          <SomaliFlagBadge />

          <div className="ml-auto flex items-center gap-4">
            <CartIcon />

            <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold">
              <Link href="/library">Library</Link>
              <Link href="/courses">Courses</Link>
              <Link href="/insights">Insights</Link>
              {signedIn ? (
                <button
                  onClick={() => logoutBrowserSession("/login")}
                  className="bg-blue-600 text-white px-4 py-2 rounded"
                >
                  Logout
                </button>
              ) : (
                <Link href="/login" className="bg-blue-600 text-white px-4 py-2 rounded">
                  Login
                </Link>
              )}
            </nav>

            <button
              className="lg:hidden"
              onClick={() => setMobileMenuOpen(v => !v)}
            >
              {mobileMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
        </>
      )}

      {!isStudentLessonsWorkspace && <div className="h-28" />}

      {/* ───────── Mobile Menu Dropdown ───────── */}
      {!isStudentLessonsWorkspace && mobileMenuOpen && (
        <>
          <div
            className="fixed inset-0 z-[70] lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div
            className="fixed top-[96px] left-0 right-0 z-[80] lg:hidden px-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-white border border-black rounded-lg p-4 flex flex-col space-y-3">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  placeholder="Search tutorials, courses and ebooks..."
                  className="w-full text-sm pl-9 pr-3 py-2 rounded-lg bg-gray-100 outline-none"
                />
              </div>

              <Link href="/library" onClick={() => setMobileMenuOpen(false)}>Library</Link>
              <Link href="/courses" onClick={() => setMobileMenuOpen(false)}>Courses</Link>
              <Link href="/insights" onClick={() => setMobileMenuOpen(false)}>Insights</Link>
              <Link href="/certifications" onClick={() => setMobileMenuOpen(false)}>Certifications</Link>

              {signedIn ? (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logoutBrowserSession("/login");
                  }}
                  className="bg-pink-600 text-white py-2 px-4 rounded font-semibold text-left"
                >
                  Logout
                </button>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="bg-pink-600 text-white py-2 px-4 rounded font-semibold"
                >
                  Login
                </Link>
              )}
            </div>
          </div>
        </>
      )}

      {/* ───────── Mobile Topics Sidebar ───────── */}
      <>
        {!isStudentLessonsWorkspace && <>
        <div
          className={`fixed inset-0 z-[70] lg:hidden
            ${topicsOpen ? "pointer-events-auto" : "pointer-events-none"}
          `}
          onClick={() => setTopicsOpen(false)}
        />

        <div
          className={`fixed left-0 top-[96px] bottom-0 z-[80]
            w-[66vw] max-w-[840px]
            bg-white border-r border-black
            transform transition-transform duration-300 ease-out lg:hidden
            ${topicsOpen ? "translate-x-0" : "-translate-x-full"}
          `}
        >
          <Sidebar
            selectedCategory={currentCategory}
            activeLesson={currentLesson}
            onNavigate={() => setTopicsOpen(false)}
          />
        </div>
        </>}
      </>

      {/* ───────── Page Content ───────── */}
      {isStudentLessonsWorkspace ? (isLessonsHome ? children : (
        <StudentLessonWorkspaceShell category={currentCategory ?? ""} lesson={currentLesson ?? ""} previewMode={lessonViewerRole === "teacher"} modalPreview={teacherModalPreview}>
          {children}
        </StudentLessonWorkspaceShell>
      )) : isLessonsRoute && !isLessonsHome ? (
        <div className="mx-auto w-full max-w-[1440px] px-3 pb-12 sm:px-5 lg:px-6">
          <div className="grid gap-4 lg:grid-cols-[270px_minmax(0,1fr)]">
            <aside className="sticky top-28 hidden h-[calc(100vh-8rem)] self-start overflow-hidden lg:block">
              <div className="h-full overflow-hidden rounded-lg border border-[#e1e7f0] bg-white">
                <Sidebar selectedCategory={currentCategory} activeLesson={currentLesson} />
              </div>
            </aside>

            <main className="min-h-[70vh] min-w-0 rounded-lg border border-[#e1e7f0] bg-white px-5 py-6 sm:px-8 sm:py-8">
              {children}
            </main>
          </div>
        </div>
      ) : (
        <main className="max-w-[2200px] mx-auto px-2 py-6 bg-white border border-black rounded-md">
          {children}
        </main>
      )}
    </div>
  );
}
