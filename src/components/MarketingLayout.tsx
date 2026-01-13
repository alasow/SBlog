"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { Menu, X } from "lucide-react";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // 🔹 Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  return (
    <div className="min-h-screen bg-[#f8faff] flex flex-col">
      {/* Top Navigation */}
      <nav className="bg-white shadow-md sticky top-0 z-50" ref={menuRef}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          
          {/* Logo – never wrap */}
          <Link
            href="/"
            className="text-2xl font-bold text-blue-600 hover:text-blue-800 whitespace-nowrap"
          >
            Sarmad Platform
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/lessons" className="nav-link">Lessons</Link>
            <Link href="/pricing" className="nav-link">Pricing</Link>
            <Link href="/about" className="nav-link">About</Link>
            <Link href="/signin" className="nav-link font-semibold">
              Sign In
            </Link>
          </div>

          {/* Mobile Right Section */}
          <div className="md:hidden flex items-center gap-4">
            {/* Sign In always visible */}
            <Link
              href="/signin"
              className="text-gray-700 hover:text-blue-600 font-medium whitespace-nowrap"
            >
              Sign In
            </Link>

            {/* Hamburger */}
           <button
  onClick={() => setOpen((prev) => !prev)}
  className="text-gray-800"
  aria-label="Toggle menu"
>

              {open ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
       
{open && (
  <div className="md:hidden bg-white border-t shadow-md">
    <div className="flex flex-col px-6 py-4 space-y-4">
      <Link
        href="/lessons"
        className="text-gray-800 font-medium hover:text-blue-600"
      >
        Lessons
      </Link>
      <Link
        href="/pricing"
        className="text-gray-800 font-medium hover:text-blue-600"
      >
        Pricing
      </Link>
      <Link
        href="/about"
        className="text-gray-800 font-medium hover:text-blue-600"
      >
        About
      </Link>
    </div>
  </div>
)}
      </nav>

      {/* Page Content */}
      <main className="flex-grow flex flex-col items-center justify-center px-6 py-12">
        {children}
      </main>
    </div>
  );
}
