"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import categories from "@/data/categories.json";

import {
  Menu,
  X,
  Search,
  ChevronDown,
  BookOpen,
  GraduationCap,
  Code,
} from "lucide-react";

import CategoryBar from "./CategoryBar";
import Sidebar from "./Sidebar";

export default function LayoutClientWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [topicsOpen, setTopicsOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  // 🔑 NEW: active course
  const [activeCourse, setActiveCourse] = useState<string | null>(null);

  useEffect(() => {
    if (pathname === "/") setSelectedCategory(null);

    // Reset course selection when leaving lessons
    if (!pathname.startsWith("/lessons")) {
      setActiveCourse(null);
    }

    setMobileMenuOpen(false);
  }, [pathname]);
  useEffect(() => {
    if (pathname === "/") setSelectedCategory(null);
    setMobileMenuOpen(false);
  }, [pathname]);

  const isHome = pathname === "/lessons";
  const isLessonsLanding =
    pathname === "/lessons" && !activeCourse;
  return (
    <div className="min-h-screen bg-[#f5f5f5] overflow-x-hidden">

      {/* ───────── Utility Top Bar ───────── */}
      <nav className="bg-black text-white text-sm sticky top-0 z-[60] h-10 flex items-center">
        <div className="max-w-[1800px] mx-auto px-3 flex w-full items-center">
          <span className="font-medium">Sarmad Learning Platform</span>
          <span className="ml-4 opacity-80 hidden sm:block">
            Knowledge for Everyone
          </span>
          <div className="ml-auto opacity-70">Learn • Practice • Grow</div>
        </div>
      </nav>

      {/* ───────── Main Navigation ───────── */}
      <header className="bg-white border-b border-gray-300 sticky top-10 lg:top-0 z-50">
        <div className="max-w-[1800px] mx-auto px-2 sm:px-3 md:px-4 h-14 flex items-center gap-3">

          {/* Logo / Topics */}
          <button
            onClick={() => setTopicsOpen((v) => !v)}
            className="flex items-center gap-1 font-bold text-blue-600 text-lg lg:pointer-events-none"
          >
            <span className="hidden lg:block">Sarmad Learning</span>
            <span className="lg:hidden">Topics</span>
            <ChevronDown className="w-4 h-4 lg:hidden" />
          </button>

         {/* Categories (desktop only) */}
<button className="hidden lg:flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-blue-600">
  <svg
    className="w-4 h-4"
    fill="currentColor"
    viewBox="0 0 512 512"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M64 64l0 128 128 0 0-128L64 64zM32 32l32 0 128 0 32 0 0 32 0 128 0 32-32 0L64 224l-32 0 0-32L32 64l0-32zM64 320l0 128 128 0 0-128L64 320zM32 288l32 0 128 0 32 0 0 32 0 128 0 32-32 0L64 480l-32 0 0-32 0-128 0-32zM448 64L320 64l0 128 128 0 0-128zM320 32l128 0 32 0 0 32 0 128 0 32-32 0-128 0-32 0 0-32 0-128 0-32 32 0zm0 288l0 128 128 0 0-128-128 0zm-32-32l32 0 128 0 32 0 0 32 0 128 0 32-32 0-128 0-32 0 0-32 0-128 0-32z" />
  </svg>
  Categories
  {/* <ChevronDown className="w-4 h-4" /> */}
</button>

         
    {/* Search (desktop only) */}
          <div className="hidden lg:flex relative w-full max-w-[600px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              placeholder="Search tutorials..."
              className="w-full text-sm pl-9 pr-3 py-2 rounded-full bg-gray-100 focus:bg-white focus:border-blue-500 border border-transparent outline-none transition"
            />
          </div>

          {/* Right actions */}
          <div className="ml-auto flex items-center gap-4">

            {/* Desktop links */}
            <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-gray-700">
              <Link href="/library" className="hover:text-blue-600">Library</Link>
              <Link href="/courses" className="hover:text-blue-600">Courses</Link>
              <Link
                href="/login"
                className="bg-blue-600 text-white px-4 py-2 rounded hover:opacity-90"
              >
                Login
              </Link>
            </nav>

            {/* Mobile toggle (Menu / X) */}
             {/* ✅ MOBILE Categories (LEFT of hamburger) */}
            <button
              onClick={() => setTopicsOpen((v) => !v)}
              className="lg:hidden flex items-center gap-2 text-sm font-semibold text-gray-700"
            >
              <svg
                className="w-4 h-4"
                fill="currentColor"
                viewBox="0 0 512 512"
              >
                <path d="M64 64h128v128H64zM320 64h128v128H320zM64 320h128v128H64zM320 320h128v128H320z" />
              </svg>
              Categories
            </button>
            <button
              className="lg:hidden"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* ───────── Mobile Menu Dropdown ───────── */}
      {mobileMenuOpen && (
        <div className="lg:hidden px-1 pt-1">
          <div className="bg-white border border-gray-300 rounded-lg shadow-lg p-4 flex flex-col space-y-3 relative">

            {/* Search */}
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                placeholder="Search tutorials, courses and ebooks..."
                className="w-full text-sm pl-9 pr-3 py-2 rounded-lg bg-gray-100 outline-none border border-white transition-colors hover:border-gray-400 focus:border-green-600"
              />
            </div>

            {/* Links */}
            <Link
              href="/library"
              className="text-gray-700 font-semibold hover:text-green-600 transition-colors"
            >
              Library
            </Link>

            <Link
              href="/courses"
              className="text-gray-700 font-semibold hover:text-green-600 transition-colors"
            >
              Courses
            </Link>

            <Link
              href="/certifications"
              className="text-gray-700 font-semibold hover:text-green-600 transition-colors"
            >
              Certifications
            </Link>

            <Link
              href="/login"
              className="bg-green-600 text-white py-2 px-4 rounded hover:opacity-80 font-semibold mt-2"
            >
              Login
            </Link>
          </div>
        </div>
      )}

      {/* ───────── Topics dropdown (mobile) ───────── */}
      {topicsOpen && (
        <div className="lg:hidden px-1 pt-1">
          <div className="bg-white border border-gray-300 rounded-lg shadow-lg p-3 relative">
            <button
              className="absolute top-2 right-2"
              onClick={() => setTopicsOpen(false)}
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
            <CategoryBar
              selectedCategory={selectedCategory}
              onSelect={(id) => {
                setSelectedCategory(id);
                setTopicsOpen(false);
              }}
            />
          </div>
        </div>
      )}

     

      {/* ───────── Main Layout ───────── */}
      <div className="px-1 sm:px-2 md:px-3 lg:px-0 pb-16 w-full max-w-[2200px] mx-auto">
       {/* ───────── Landing Panel (Home Only) ───────── */}
{/* ───────── Landing Panel (Home Only) ───────── */}
{isHome && (
  <section className="w-full">
    <div className="max-w-[1600px] mx-auto px-2 sm:px-3 md:px-4">

      {/* Hero */}
      <div className="bg-white border rounded-lg p-6 md:p-10 mb-4">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
          Learn Skills That Matter
        </h1>
        <p className="mt-3 text-gray-600 max-w-3xl">
          Free, structured tutorials designed for students and professionals.
          Learn step by step — from basics to advanced.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/library"
            className="bg-blue-600 text-white px-6 py-2 rounded-md font-semibold hover:opacity-90"
          >
            Browse Library
          </Link>
          <Link
            href="/courses"
            className="border border-gray-300 px-6 py-2 rounded-md font-semibold text-gray-700 hover:bg-gray-50"
          >
            View Courses
          </Link>
        </div>
      </div>

      {/* Categories / Updates */}
     {isLessonsLanding && (
  <div className="bg-white border rounded-2xl p-6 md:p-10">
    <h2 className="text-2xl font-bold mb-2">
      Latest <span className="text-green-600">Updates</span>
    </h2>
    <p className="text-gray-600 mb-6">
      Newly added and updated tutorials
    </p>

    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
      {categories.map((cat) => (
        <Link
  key={cat.id}
  href={`/lessons/${cat.id}`}
  target="_blank"
  className="bg-gray-50 hover:bg-white border rounded-xl p-5
             shadow-sm hover:shadow-md transition text-left block"
>
  <h3 className="text-lg font-semibold text-blue-600">
    {cat.name}
  </h3>
  <p className="mt-2 text-sm text-gray-600">
    {cat.description}
  </p>
</Link>

        // <button
        //   key={cat.id}
        //   onClick={() => {
        //   //  setActiveCourse(cat.id);
        //     setSelectedCategory(cat.id);
        //   }}
        //   className="bg-gray-50 hover:bg-white border rounded-xl p-5
        //              shadow-sm hover:shadow-md transition text-left"
        // >
        //   <h3 className="text-lg font-semibold text-blue-600">
        //     {cat.name}
        //   </h3>

        //   <p className="mt-2 text-sm text-gray-600">
        //     {cat.description}
        //   </p>
        // </button>
      ))}
    </div>
  </div>
)}

    </div>
  </section>
)}


      </div>
    </div>
  );
}
